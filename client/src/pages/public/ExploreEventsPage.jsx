import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { listPublishedEvents } from '../../api/tixoraApi';
import StatusBadge from '../../components/common/StatusBadge';
import { EventStatusEnum } from '../../constants/enums';
import { formatDateRange, getDeterministicGradient } from '../../utils/formatters';

function useCountdown(targetIso) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!targetIso) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  return useMemo(() => {
    if (!targetIso) return null;
    const diff = new Date(targetIso).getTime() - now;
    if (Number.isNaN(diff) || diff <= 0) {
      return { days: '00', hours: '00', minutes: '00', seconds: '00', ended: true };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    const pad = (n) => String(n).padStart(2, '0');
    return {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
      ended: false,
    };
  }, [targetIso, now]);
}

export default function ExploreEventsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filterMode, setFilterMode] = useState('ALL'); // ALL | UPCOMING
  const [page, setPage] = useState(0);
  const pageSize = 9;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['published-events', debouncedQuery, page, pageSize],
    queryFn: () => listPublishedEvents({ q: debouncedQuery, page, size: pageSize }),
    keepPreviousData: true,
  });

  const events = data?.content || [];
  const filteredEvents = useMemo(() => {
    if (filterMode === 'UPCOMING') {
      const now = Date.now();
      return events.filter((ev) => !ev.start || new Date(ev.start).getTime() >= now);
    }
    return events;
  }, [events, filterMode]);

  const featuredEvent = useMemo(() => {
    if (events.length === 0) return null;
    const upcoming = events.find((e) => e.start && new Date(e.start).getTime() > Date.now());
    return upcoming || events[0];
  }, [events]);

  const countdown = useCountdown(featuredEvent?.start);

  const totalPages = data?.totalPages ?? 0;
  const currentPage = data?.number ?? 0;
  const totalElements = data?.totalElements ?? 0;

  return (
    <div className="space-y-8">
      {/* Featured Event Hero Banner */}
      {featuredEvent && (
        <section className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-[#27272A] dark:bg-[#121216] sm:p-8">
          <div
            className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${getDeterministicGradient(
              featuredEvent.id
            )} opacity-60`}
          />
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                <Sparkles className="h-3.5 w-3.5" />
                Featured Event
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-3xl lg:text-4xl">
                {featuredEvent.name}
              </h1>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-violet-400" />
                  {formatDateRange(featuredEvent.start, featuredEvent.end)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  {featuredEvent.venue}
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {countdown && !countdown.ended && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white/80 px-3.5 py-2 font-mono text-sm font-semibold text-zinc-900 backdrop-blur dark:border-[#27272A] dark:bg-[#09090B]/80 dark:text-zinc-100">
                    <span>{countdown.days}d</span>
                    <span className="text-zinc-500">:</span>
                    <span>{countdown.hours}h</span>
                    <span className="text-zinc-500">:</span>
                    <span>{countdown.minutes}m</span>
                    <span className="text-zinc-500">:</span>
                    <span className="text-violet-400">{countdown.seconds}s</span>
                  </div>
                )}

                <Link
                  to={`/events/${featuredEvent.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500"
                >
                  Reserve Tickets
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Decorative Neon Ticket Graphic */}
            <div className="hidden shrink-0 lg:flex">
              <div className="flex h-36 w-56 rotate-3 flex-col justify-between rounded-2xl border border-violet-500/40 bg-gradient-to-br from-violet-600/30 via-[#18181F]/90 to-cyan-500/20 p-4 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between text-xs font-semibold text-violet-300">
                  <span>TIXORA PASS</span>
                  <Ticket className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <div className="line-clamp-2 text-sm font-bold text-white">
                    {featuredEvent.name}
                  </div>
                  <div className="mt-1 text-[11px] font-mono text-zinc-400">
                    {featuredEvent.venue}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search & Filter Controls */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search published events by name or venue..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder-zinc-400 focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-100 dark:placeholder-zinc-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('ALL')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filterMode === 'ALL'
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-400 dark:hover:bg-[#18181F]'
            }`}
          >
            All Events
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('UPCOMING')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filterMode === 'UPCOMING'
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-400 dark:hover:bg-[#18181F]'
            }`}
          >
            Upcoming
          </button>
        </div>
      </section>

      {/* Event Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-[#27272A] dark:bg-[#121216]"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center">
          <p className="text-sm font-medium text-rose-400">
            Unable to load published events from the server.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600"
          >
            Retry
          </button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center dark:border-[#27272A] dark:bg-[#121216]">
          <Ticket className="mx-auto h-10 w-10 text-zinc-500" />
          <h3 className="mt-4 text-base font-semibold">No published events found</h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {debouncedQuery
              ? `No events matched "${debouncedQuery}". Try a different search term.`
              : 'Check back soon for newly published events.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <article
              key={event.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:border-violet-500/50 dark:border-[#27272A] dark:bg-[#121216]"
            >
              {/* Deterministic Gradient Header */}
              <div
                className={`relative h-24 bg-gradient-to-br ${getDeterministicGradient(
                  event.id
                )} p-4`}
              >
                <div className="flex items-start justify-between">
                  <span className="rounded-lg bg-black/30 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                    TIXORA LIVE
                  </span>
                  <StatusBadge status={EventStatusEnum.PUBLISHED} />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="line-clamp-1 text-lg font-bold text-zinc-900 transition group-hover:text-violet-400 dark:text-white">
                    {event.name}
                  </h2>
                  <div className="mt-2.5 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                      <span>{formatDateRange(event.start, event.end)}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                      <span className="line-clamp-1">{event.venue}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-[#27272A]">
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Instant QR Pass
                  </span>
                  <Link
                    to={`/events/${event.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
                  >
                    View Event
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-6 dark:border-[#27272A] sm:flex-row">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Showing page {currentPage + 1} of {totalPages} ({totalElements} published events)
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={data?.first}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 disabled:opacity-40 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-300"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={data?.last}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 disabled:opacity-40 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-300"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

