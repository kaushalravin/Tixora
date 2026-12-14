import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Layers,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { deleteOrganizerEvent, listOrganizerEvents } from '../../api/tixoraApi';
import StatusBadge from '../../components/common/StatusBadge';
import { EventStatusEnum } from '../../constants/enums';
import { formatDateRange } from '../../utils/formatters';

export default function OrganizerDashboardPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['organizer-events', page],
    queryFn: () => listOrganizerEvents({ page, size: 10 }),
    keepPreviousData: true,
  });

  const deleteMutation = useMutation({
    mutationFn: (eventId) => deleteOrganizerEvent(eventId),
    onSuccess: () => {
      toast.success('Event deleted');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
    },
  });

  const events = data?.content || [];

  const kpis = useMemo(() => {
    const totalEvents = data?.totalElements ?? events.length;
    const publishedCount = events.filter((e) => e.status === EventStatusEnum.PUBLISHED).length;
    const draftCount = events.filter((e) => e.status === EventStatusEnum.DRAFT).length;
    const totalTiers = events.reduce((acc, e) => acc + (e.ticketTypes?.length || 0), 0);
    return { totalEvents, publishedCount, draftCount, totalTiers };
  }, [data, events]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesStatus = statusFilter === 'ALL' || ev.status === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ev.name?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [events, statusFilter, searchTerm]);

  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Organizer Studio</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage your events, schedules, and ticket tier configurations.
          </p>
        </div>
        <Link
          to="/organizer/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          Create New Event
        </Link>
      </div>

      {/* KPI Summary Cards (Derived strictly from backend data) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#121216]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Events</div>
          <div className="mt-2 font-mono text-3xl font-extrabold">{kpis.totalEvents}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#121216]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Published Events</div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-400">
            {kpis.publishedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#121216]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Draft Events</div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-amber-400">
            {kpis.draftCount}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#121216]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Configured Tiers
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-violet-400">
            {kpis.totalTiers}
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', ...Object.values(EventStatusEnum)].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? 'bg-violet-600 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-400 dark:hover:bg-[#18181F]'
              }`}
            >
              {status === 'ALL' ? 'All Events' : status}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by name or venue..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#121216]"
          />
        </div>
      </div>

      {/* Events Table */}
      {isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-[#27272A] dark:bg-[#121216]" />
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center">
          <p className="text-sm text-rose-400">Failed to load organizer events.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center dark:border-[#27272A] dark:bg-[#121216]">
          <Calendar className="mx-auto h-10 w-10 text-zinc-500" />
          <h3 className="mt-4 text-base font-semibold">No events found</h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Create your first event to configure ticket tiers and start selling.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-[#27272A] dark:bg-[#121216]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-[#27272A] dark:text-zinc-400">
                <th className="px-5 py-3.5">Event Name &amp; Venue</th>
                <th className="px-5 py-3.5">Schedule</th>
                <th className="px-5 py-3.5">Sales Window</th>
                <th className="px-5 py-3.5">Tiers</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-[#27272A]">
              {filteredEvents.map((ev) => (
                <tr
                  key={ev.id}
                  className="transition hover:bg-zinc-50 dark:hover:bg-[#18181F]/60"
                >
                  <td className="px-5 py-4">
                    <div className="font-semibold text-zinc-900 dark:text-white">{ev.name}</div>
                    <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {ev.venue}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-zinc-600 dark:text-zinc-300">
                    {formatDateRange(ev.start, ev.end)}
                  </td>
                  <td className="px-5 py-4 text-xs text-zinc-600 dark:text-zinc-300">
                    {ev.salesStart || ev.salesEnd
                      ? formatDateRange(ev.salesStart, ev.salesEnd)
                      : 'Always Open'}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-1 dark:bg-[#18181F]">
                      <Layers className="h-3.5 w-3.5 text-violet-400" />
                      {ev.ticketTypes?.length || 0}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={ev.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/organizer/events/${ev.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500"
                      >
                        <ListChecks className="h-3.5 w-3.5" />
                        Manage Tiers
                      </Link>
                      <Link
                        to={`/organizer/events/${ev.id}/edit`}
                        title="Edit Event"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:text-zinc-300 dark:hover:bg-[#18181F]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(ev)}
                        title="Delete Event"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 dark:border-[#27272A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-zinc-500">
            Page {page + 1} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={data?.first}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-[#27272A]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={data?.last}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-[#27272A]"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#27272A] bg-[#121216] p-6 text-zinc-100 shadow-2xl">
            <h3 className="text-lg font-bold">Delete Event</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-white">{deleteTarget.name}</span>? This action
              cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#27272A] px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-[#18181F]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Event'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

