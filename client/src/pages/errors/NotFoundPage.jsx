import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Ticket } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-500/10 text-violet-400">
        <Ticket className="h-8 w-8" />
      </div>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">404 — Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
        The stage or ticket route you requested does not exist.
      </p>
      <Link
        to="/events"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
      >
        <Compass className="h-4 w-4" />
        Explore Events
      </Link>
    </div>
  );
}

