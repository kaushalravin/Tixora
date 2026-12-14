import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCog,
  CheckCircle2,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Ticket,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { API_BASE_URL } from '../../api/client';
import { UserRoleEnum } from '../../constants/enums';

const ROLE_CARDS = [
  {
    role: UserRoleEnum.ATTENDEE,
    title: 'Attendee',
    description: 'Browse events, buy tickets & access wallet',
    icon: UserCheck,
    route: '/events',
  },
  {
    role: UserRoleEnum.ORGANIZER,
    title: 'Event Organizer',
    description: 'Create events, manage ticket tiers & capacity',
    icon: CalendarCog,
    route: '/organizer/events',
  },
  {
    role: UserRoleEnum.STAFF,
    title: 'Gate Staff / Scanner',
    description: 'Validate attendee QR codes & check-ins',
    icon: QrCode,
    route: '/scanner',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState(UserRoleEnum.ATTENDEE);

  const handleOAuth2Sso = () => {
    const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8081';
    const realm = import.meta.env.VITE_KEYCLOAK_REALM || 'tixora';
    const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'tixora-client';
    const redirectUri = encodeURIComponent(`${window.location.origin}/events`);
    sessionStorage.setItem('tixora_pending_role', selectedRole);
    const ssoUrl =
      import.meta.env.VITE_OAUTH2_LOGIN_URL ||
      `${keycloakUrl}/realms/${realm}/protocol/openid-connect/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=openid`;
    toast.info('Redirecting to Keycloak OIDC...');
    window.location.href = ssoUrl;
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#09090B] px-4 py-12 text-zinc-100">
      {/* Stage Ambient Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-violet-600/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-[140px]" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-[#27272A] bg-[#121216]/95 p-6 shadow-2xl shadow-violet-950/30 backdrop-blur-xl sm:p-8">
        {/* Brand */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/30">
              <Ticket className="h-6 w-6" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">TIXORA</h1>
              <p className="text-xs text-zinc-400">Event Ticketing &amp; Verification Platform</p>
            </div>
          </div>

          <h2 className="mt-6 text-xl font-bold text-white sm:text-2xl">
            Sign In to Your Workspace
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Choose your access role to connect to the Spring Boot portal.
          </p>
        </div>

        {/* Role Selector Cards */}
        <div className="mt-6">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Select Your Access Role <span className="text-rose-400">*</span>
          </label>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {ROLE_CARDS.map((card) => {
              const Icon = card.icon;
              const isSelected = selectedRole === card.role;
              return (
                <button
                  key={card.role}
                  type="button"
                  onClick={() => setSelectedRole(card.role)}
                  className={`relative flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-violet-500 bg-violet-600/10 ring-1 ring-violet-500/40'
                      : 'border-[#27272A] bg-[#18181F] hover:border-zinc-700'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Icon
                      className={`h-4 w-4 ${
                        isSelected ? 'text-violet-400' : 'text-zinc-400'
                      }`}
                    />
                    {isSelected ? (
                      <CheckCircle2 className="h-4 w-4 text-violet-400" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-zinc-700" />
                    )}
                  </div>
                  <div className="mt-3 text-sm font-semibold text-white">{card.title}</div>
                  <div className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {card.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary OAuth2 SSO Button */}
        <div className="mt-6">
          <button
            type="button"
            onClick={handleOAuth2Sso}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
          >
            <ShieldCheck className="h-4 w-4" />
            Continue with OAuth2 SSO
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </button>
          <p className="mt-2 text-center text-xs text-zinc-500">
            Secure OIDC Bearer JWT authentication via Spring Security
          </p>
        </div>

        {/* Browse Public Events */}
        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="text-xs font-medium text-zinc-400 underline-offset-4 hover:text-zinc-200 hover:underline"
          >
            Browse Public Events without signing in
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="relative z-10 mt-6 flex w-full max-w-xl items-center justify-between text-xs text-zinc-500">
        <span>Spring Boot API: {API_BASE_URL}</span>
        <span>Protected by Spring Security RBAC</span>
      </div>
    </div>
  );
}

