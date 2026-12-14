import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredToken, setStoredToken } from '../api/client';
import { UserRoleEnum } from '../constants/enums';

const AuthContext = createContext(null);
const ACTIVE_ROLE_KEY = 'tixora_active_role';

function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function extractRolesFromClaims(claims) {
  if (!claims) return [];
  const rawRoles = claims?.realm_access?.roles;
  if (!Array.isArray(rawRoles)) return [];
  const normalized = rawRoles
    .filter((r) => typeof r === 'string' && r.startsWith('ROLE_'))
    .map((r) => r.replace(/^ROLE_/, '').toUpperCase())
    .filter((r) => Object.values(UserRoleEnum).includes(r));
  return Array.from(new Set(normalized));
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getStoredToken());
  const [activeRole, setActiveRoleState] = useState(() => {
    const saved = localStorage.getItem(ACTIVE_ROLE_KEY);
    return Object.values(UserRoleEnum).includes(saved) ? saved : UserRoleEnum.ATTENDEE;
  });

  const claims = useMemo(() => decodeJwtPayload(token), [token]);

  const tokenRoles = useMemo(() => {
    const extracted = extractRolesFromClaims(claims);
    return extracted.length > 0 ? extracted : [UserRoleEnum.ATTENDEE];
  }, [claims]);

  const user = useMemo(() => {
    if (!token) return null;
    return {
      id: claims?.sub || 'unknown',
      name: claims?.name || claims?.preferred_username || 'Tixora User',
      email: claims?.email || '',
      roles: tokenRoles,
      exp: claims?.exp || null,
    };
  }, [token, claims, tokenRoles]);

  useEffect(() => {
    if (token && !tokenRoles.includes(activeRole)) {
      const next = tokenRoles[0] || UserRoleEnum.ATTENDEE;
      setActiveRoleState(next);
      localStorage.setItem(ACTIVE_ROLE_KEY, next);
    }
  }, [token, tokenRoles, activeRole]);

  const loginWithToken = useCallback((rawToken, preferredRole) => {
    const cleanToken = rawToken.trim().replace(/^Bearer\s+/i, '');
    const parsed = decodeJwtPayload(cleanToken);
    if (!parsed || !parsed.sub) {
      throw new Error('Invalid JWT token. Expected a valid 3-part Bearer JWT with a "sub" claim.');
    }
    setStoredToken(cleanToken);
    setTokenState(cleanToken);

    const roles = extractRolesFromClaims(parsed);
    const chosenRole =
      preferredRole && (roles.length === 0 || roles.includes(preferredRole))
        ? preferredRole
        : roles[0] || UserRoleEnum.ATTENDEE;

    setActiveRoleState(chosenRole);
    localStorage.setItem(ACTIVE_ROLE_KEY, chosenRole);
    return chosenRole;
  }, []);

  const switchRole = useCallback((role) => {
    if (!Object.values(UserRoleEnum).includes(role)) return;
    setActiveRoleState(role);
    localStorage.setItem(ACTIVE_ROLE_KEY, role);
  }, []);

  const logout = useCallback(() => {
    setStoredToken('');
    setTokenState('');
    localStorage.removeItem(ACTIVE_ROLE_KEY);
    sessionStorage.removeItem('tixora_pending_role');

    const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8081';
    const realm = import.meta.env.VITE_KEYCLOAK_REALM || 'tixora';
    const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'tixora-client';
    const postLogoutUri = encodeURIComponent(window.location.origin);
    window.location.href = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/logout?client_id=${clientId}&post_logout_redirect_uri=${postLogoutUri}`;
  }, []);

  const isAuthenticated = Boolean(token && user);

  // Automatically exchange Keycloak OIDC authorization code for JWT on redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (!code) return;

    const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8081';
    const realm = import.meta.env.VITE_KEYCLOAK_REALM || 'tixora';
    const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'tixora-client';
    const redirectUri = `${window.location.origin}/events`;
    const pendingRole = sessionStorage.getItem('tixora_pending_role') || undefined;

    // Clean ?code=... from URL immediately
    window.history.replaceState({}, document.title, window.location.pathname);

    fetch(`${keycloakUrl}/realms/${realm}/protocol/openid-connect/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        code,
        redirect_uri: redirectUri,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.access_token) {
          loginWithToken(data.access_token, pendingRole);
          sessionStorage.removeItem('tixora_pending_role');
        }
      })
      .catch(() => {});
  }, [loginWithToken]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated,
      activeRole,
      availableRoles: isAuthenticated ? tokenRoles : Object.values(UserRoleEnum),
      loginWithToken,
      switchRole,
      logout,
    }),
    [token, user, isAuthenticated, activeRole, tokenRoles, loginWithToken, switchRole, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

