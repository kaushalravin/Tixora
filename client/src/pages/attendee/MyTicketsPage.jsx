import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Compass, QrCode, Ticket } from 'lucide-react';
import { listMyTickets } from '../../api/tixoraApi';
import StatusBadge from '../../components/common/StatusBadge';
import QrPassModal from '../../components/tickets/QrPassModal';
import { TicketStatusEnum } from '../../constants/enums';
import { formatCurrency, truncateUuid } from '../../utils/formatters';

export default function MyTicketsPage() {
  const { ticketId: routeTicketId } = useParams();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTicketId, setSelectedTicketId] = useState(routeTicketId || null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-tickets'],
    queryFn: () => listMyTickets({ page: 0, size: 50 }),
  });

  const tickets = data?.content || [];

  const counts = useMemo(() => {
    const published = tickets.filter((t) => t.status === TicketStatusEnum.PUBLISHED).length;
    const cancelled = tickets.filter((t) => t.status === TicketStatusEnum.CANCELLED).length;
    return { all: tickets.length, published, cancelled };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    if (statusFilter === 'ALL') return tickets;
    return tickets.filter((t) => t.status === statusFilter);
  }, [tickets, statusFilter]);

  const activeModalId = routeTicketId || selectedTicketId;

  const handleOpenPass = (id) => {
    setSelectedTicketId(id);
  };

  const handleClosePass = () => {
    setSelectedTicketId(null);
    if (routeTicketId) {
      navigate('/my-tickets', { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">My Ticket Wallet</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Show these digital passes at the gate for fast QR entry.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              statusFilter === 'ALL'
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-400 dark:hover:bg-[#18181F]'
            }`}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter(TicketStatusEnum.PUBLISHED)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              statusFilter === TicketStatusEnum.PUBLISHED
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-400 dark:hover:bg-[#18181F]'
            }`}
          >
            Active ({counts.published})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter(TicketStatusEnum.CANCELLED)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              statusFilter === TicketStatusEnum.CANCELLED
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-400 dark:hover:bg-[#18181F]'
            }`}
          >
            Cancelled ({counts.cancelled})
          </button>
        </div>
      </div>

      {/* Tickets List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-[#27272A] dark:bg-[#121216]"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center">
          <p className="text-sm font-medium text-rose-400">
            Could not load your tickets. Make sure you are signed in and the backend is running.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center dark:border-[#27272A] dark:bg-[#121216]">
          <Ticket className="mx-auto h-10 w-10 text-zinc-500" />
          <h3 className="mt-4 text-base font-semibold">No tickets in your wallet</h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Explore upcoming events and reserve your digital QR pass.
          </p>
          <Link
            to="/events"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            <Compass className="h-4 w-4" />
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:border-violet-500/50 dark:border-[#27272A] dark:bg-[#121216] sm:flex-row"
            >
              {/* Left Stub */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-violet-600/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-400">
                      {ticket.ticketType?.name || 'Standard Pass'}
                    </span>
                    <StatusBadge status={ticket.status} />
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      #{truncateUuid(ticket.id)}
                    </span>
                    <span className="font-mono text-lg font-extrabold text-zinc-900 dark:text-white">
                      {formatCurrency(ticket.ticketType?.price)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Perforated Divider */}
              <div className="relative flex items-center justify-center border-t border-dashed border-zinc-300 dark:border-[#27272A] sm:w-px sm:border-l sm:border-t-0" />

              {/* Right Stub */}
              <div className="flex items-center justify-between gap-4 bg-zinc-50/70 p-5 dark:bg-[#18181F]/60 sm:w-48 sm:flex-col sm:justify-center">
                <QrCode className="hidden h-7 w-7 text-violet-400 sm:block" />
                <button
                  type="button"
                  onClick={() => handleOpenPass(ticket.id)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-violet-600/20 transition hover:bg-violet-500"
                >
                  Open QR Pass
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeModalId && <QrPassModal ticketId={activeModalId} onClose={handleClosePass} />}
    </div>
  );
}

