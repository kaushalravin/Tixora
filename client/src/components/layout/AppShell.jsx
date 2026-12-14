import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  ChevronDown,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UserRoleEnum } from '../../constants/enums';

const ROLE_LABELS = {
  [UserRoleEnum.ATTENDEE]: 'Attendee',
  [UserRoleEnum.ORGANIZER]: 'Organizer Studio',
  [UserRoleEnum.STAFF]: 'Gate Terminal',
};

const ROLE_DEFAULT_ROUTES = {
  [UserRoleEnum.ATTENDEE]: '/events',
  [UserRoleEnum.ORGANIZER]: '/organizer/events',
  [UserRoleEnum.STAFF]: '/scanner',
};

export default function AppShell() {
  const { user, isAuthenticated, activeRole, availableRoles, switchRole, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleRoleSwitch = (role) => {
    switchRole(role);
    setRoleMenuOpen(false);
    navigate(ROLE_DEFAULT_ROUTES[role] || '/events');
  };

  const handleSignOut = () => {
    logout();
  };

  // Stripped-down minimal header for Gate Staff Role
  if (activeRole === UserRoleEnum.STAFF && isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100">
        <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-md dark:border-[#27272A] dark:bg-[#121216]/90">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/25">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold tracking-tight">TIXORA GATE TERMINAL</span>
                  <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400 sm:inline-flex">
                    Live Gateway
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Operator: {user?.name || 'Gate Staff'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-[#18181F]'
                  }`
                }
              >
                <Compass className="h-4 w-4" />
                <span className="hidden sm:inline">Events</span>
              </NavLink>
              <NavLink
                to="/my-tickets"
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-[#18181F]'
                  }`
                }
              >
                <Ticket className="h-4 w-4" />
                <span className="hidden sm:inline">My Tickets</span>
              </NavLink>
              <NavLink
                to="/scanner"
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-[#18181F]'
                  }`
                }
              >
                <QrCode className="h-4 w-4" />
                Gate Scanner
              </NavLink>

              {availableRoles.length > 1 && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setRoleMenuOpen((o) => !o)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-200 dark:border-[#27272A] dark:bg-[#18181F] dark:text-zinc-200 dark:hover:bg-[#27272A]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    {ROLE_LABELS[activeRole]}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {roleMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-[#27272A] dark:bg-[#121216]">
                      {availableRoles.map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleRoleSwitch(role)}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                            role === activeRole
                              ? 'bg-violet-600/15 text-violet-400'
                              : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-[#18181F]'
                          }`}
                        >
                          <span>{ROLE_LABELS[role]}</span>
                          {role === activeRole && <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#18181F] dark:text-zinc-300 dark:hover:bg-[#27272A]"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-rose-500/10 hover:text-rose-400 dark:border-[#27272A] dark:bg-[#18181F] dark:text-zinc-300 dark:hover:border-rose-500/30 dark:hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-md dark:border-[#27272A] dark:bg-[#121216]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-6">
            <Link to={activeRole === UserRoleEnum.ORGANIZER ? '/organizer/events' : '/events'} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/25">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight">TIXORA</div>
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {activeRole === UserRoleEnum.ORGANIZER ? 'ORGANIZER STUDIO' : 'Explore & Book'}
                </div>
              </div>
            </Link>

            {/* Role-Aware Navigation */}
            <nav className="hidden items-center gap-1 md:flex">
              {activeRole === UserRoleEnum.ORGANIZER ? (
                <>
                  <NavLink
                    to="/events"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-[#18181F] dark:hover:text-zinc-100'
                      }`
                    }
                  >
                    <Compass className="h-4 w-4" />
                    Explore Events
                  </NavLink>
                  <NavLink
                    to="/my-tickets"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-[#18181F] dark:hover:text-zinc-100'
                      }`
                    }
                  >
                    <Ticket className="h-4 w-4" />
                    My Tickets
                  </NavLink>
                  <NavLink
                    to="/organizer/events"
                    end
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-[#18181F] dark:hover:text-zinc-100'
                      }`
                    }
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    My Events
                  </NavLink>
                  <NavLink
                    to="/organizer/events/new"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-[#18181F] dark:hover:text-zinc-100'
                      }`
                    }
                  >
                    <CalendarPlus className="h-4 w-4" />
                    + Create New Event
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink
                    to="/events"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-[#18181F] dark:hover:text-zinc-100'
                      }`
                    }
                  >
                    <Compass className="h-4 w-4" />
                    Explore Events
                  </NavLink>
                  {isAuthenticated && (
                    <NavLink
                      to="/my-tickets"
                      className={({ isActive }) =>
                        `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                          isActive
                            ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300'
                            : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-[#18181F] dark:hover:text-zinc-100'
                        }`
                      }
                    >
                      <Ticket className="h-4 w-4" />
                      My Tickets
                    </NavLink>
                  )}
                </>
              )}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated && availableRoles.length > 1 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setRoleMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-700 transition hover:bg-zinc-200 dark:border-[#27272A] dark:bg-[#18181F] dark:text-zinc-200 dark:hover:bg-[#27272A]"
                >
                  <span>{ROLE_LABELS[activeRole]}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {roleMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-[#27272A] dark:bg-[#121216]">
                    {availableRoles.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleSwitch(role)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                          role === activeRole
                            ? 'bg-violet-600/15 text-violet-500 dark:text-violet-300'
                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-[#18181F]'
                        }`}
                      >
                        <span>{ROLE_LABELS[role]}</span>
                        {role === activeRole && <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#18181F] dark:text-zinc-300 dark:hover:bg-[#27272A]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-[#27272A] dark:bg-[#18181F] sm:flex">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600/20 text-violet-400">
                    <UserIcon className="h-3.5 w-3.5" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-xs font-semibold">{user?.name}</div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-violet-500 dark:text-violet-400">
                      {activeRole}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-rose-500/10 hover:text-rose-500 dark:border-[#27272A] dark:bg-[#18181F] dark:text-zinc-300 dark:hover:border-rose-500/30 dark:hover:text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-600/30 transition hover:bg-violet-500"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex items-center gap-2 border-t border-zinc-200 px-4 py-2 dark:border-[#27272A] md:hidden">
          {activeRole === UserRoleEnum.ORGANIZER ? (
            <>
              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    isActive ? 'bg-violet-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                  }`
                }
              >
                Explore Events
              </NavLink>
              <NavLink
                to="/my-tickets"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    isActive ? 'bg-violet-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                  }`
                }
              >
                My Tickets
              </NavLink>
              <NavLink
                to="/organizer/events"
                end
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    isActive ? 'bg-violet-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                  }`
                }
              >
                My Events
              </NavLink>
              <NavLink
                to="/organizer/events/new"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    isActive ? 'bg-violet-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                  }`
                }
              >
                + Create New Event
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    isActive ? 'bg-violet-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                  }`
                }
              >
                Explore Events
              </NavLink>
              {isAuthenticated && (
                <NavLink
                  to="/my-tickets"
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      isActive ? 'bg-violet-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                    }`
                  }
                >
                  My Tickets
                </NavLink>
              )}
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}

