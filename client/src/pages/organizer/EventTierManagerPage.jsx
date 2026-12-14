import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { getOrganizerEvent, updateOrganizerEvent } from '../../api/tixoraApi';
import StatusBadge from '../../components/common/StatusBadge';
import { EventStatusEnum } from '../../constants/enums';
import { formatCurrency, formatDateRange } from '../../utils/formatters';

const TIER_COLORS = ['bg-violet-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-amber-500'];

export default function EventTierManagerPage() {
  const { eventId } = useParams();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTier, setEditingTier] = useState(null);
  const [tierForm, setTierForm] = useState({
    name: '',
    price: 0,
    totalAvailable: 50,
    description: '',
  });

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['organizer-event', eventId],
    queryFn: () => getOrganizerEvent(eventId),
    enabled: Boolean(eventId),
  });

  const updateMutation = useMutation({
    mutationFn: (updatedTicketTypes) =>
      updateOrganizerEvent(eventId, {
        id: event.id,
        name: event.name,
        venue: event.venue,
        start: event.start,
        end: event.end,
        salesStart: event.salesStart,
        salesEnd: event.salesEnd,
        status: event.status,
        ticketTypes: updatedTicketTypes,
      }),
    onSuccess: () => {
      toast.success('Ticket tiers updated');
      setModalOpen(false);
      setEditingTier(null);
      queryClient.invalidateQueries({ queryKey: ['organizer-event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
    },
  });

  const tiers = event?.ticketTypes || [];

  const totalCapacity = useMemo(
    () => tiers.reduce((sum, t) => sum + (Number(t.totalAvailable) || 0), 0),
    [tiers]
  );

  const openAddModal = () => {
    setEditingTier(null);
    setTierForm({ name: '', price: 0, totalAvailable: 50, description: '' });
    setModalOpen(true);
  };

  const openEditModal = (tier) => {
    setEditingTier(tier);
    setTierForm({
      name: tier.name || '',
      price: tier.price ?? 0,
      totalAvailable: tier.totalAvailable ?? 0,
      description: tier.description || '',
    });
    setModalOpen(true);
  };

  const handleSaveTier = (e) => {
    e.preventDefault();
    if (!tierForm.name.trim()) {
      toast.error('Tier name cannot be blank');
      return;
    }

    const mappedExisting = tiers.map((t) => ({
      id: t.id,
      name: t.name,
      price: Number(t.price),
      totalAvailable: Number(t.totalAvailable),
      description: t.description || '',
    }));

    let nextTiers;
    if (editingTier) {
      nextTiers = mappedExisting.map((t) =>
        t.id === editingTier.id
          ? {
              id: t.id,
              name: tierForm.name.trim(),
              price: Number(tierForm.price),
              totalAvailable: Number(tierForm.totalAvailable),
              description: tierForm.description.trim(),
            }
          : t
      );
    } else {
      nextTiers = [
        ...mappedExisting,
        {
          name: tierForm.name.trim(),
          price: Number(tierForm.price),
          totalAvailable: Number(tierForm.totalAvailable),
          description: tierForm.description.trim(),
        },
      ];
    }

    updateMutation.mutate(nextTiers);
  };

  const handleDeleteTier = (tierId) => {
    if (tiers.length <= 1) {
      toast.error('An event must have at least 1 ticket tier.');
      return;
    }
    const nextTiers = tiers
      .filter((t) => t.id !== tierId)
      .map((t) => ({
        id: t.id,
        name: t.name,
        price: Number(t.price),
        totalAvailable: Number(t.totalAvailable),
        description: t.description || '',
      }));
    updateMutation.mutate(nextTiers);
  };

  if (isLoading) {
    return (
      <div className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-[#27272A] dark:bg-[#121216]" />
    );
  }

  if (isError || !event) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center">
        <p className="text-sm text-rose-400">Event not found.</p>
        <Link to="/organizer/events" className="mt-4 inline-block text-xs font-semibold underline">
          Back to My Events
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/organizer/events"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-violet-400 dark:text-zinc-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Events
      </Link>

      {/* Event Summary Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight">{event.name}</h1>
            <StatusBadge status={event.status} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-cyan-400" />
              {event.venue}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-violet-400" />
              {formatDateRange(event.start, event.end)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/organizer/events/${event.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-100 dark:border-[#27272A] dark:hover:bg-[#18181F]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Event Details
          </Link>
          {event.status === EventStatusEnum.PUBLISHED && (
            <Link
              to={`/events/${event.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-600/10 px-3.5 py-2 text-xs font-semibold text-violet-400 hover:bg-violet-600/20"
            >
              View Public Page
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Capacity Breakdown Bar */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216]">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Configured Ticket Capacity Breakdown</h2>
          <span className="font-mono text-sm font-bold text-violet-400">
            {totalCapacity} Total Available
          </span>
        </div>

        <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#18181F]">
          {totalCapacity > 0 &&
            tiers.map((tier, idx) => {
              const pct = ((Number(tier.totalAvailable) || 0) / totalCapacity) * 100;
              return (
                <div
                  key={tier.id || idx}
                  style={{ width: `${pct}%` }}
                  className={`${TIER_COLORS[idx % TIER_COLORS.length]} transition-all`}
                  title={`${tier.name}: ${tier.totalAvailable}`}
                />
              );
            })}
        </div>

        <div className="mt-3 flex flex-wrap gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          {tiers.map((tier, idx) => (
            <span key={tier.id || idx} className="inline-flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${TIER_COLORS[idx % TIER_COLORS.length]}`}
              />
              {tier.name}: <strong className="text-zinc-200">{tier.totalAvailable}</strong>
            </span>
          ))}
        </div>
      </div>

      {/* Configured Ticket Tiers List */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Configured Ticket Tiers ({tiers.length})</h2>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-violet-600/20 hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Ticket Tier
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-[#27272A] dark:bg-[#18181F] sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-bold">{tier.name}</span>
                  <StatusBadge
                    status={tier.totalAvailable > 0 ? 'ACTIVE' : 'EXPIRED'}
                    label={tier.totalAvailable > 0 ? 'AVAILABLE' : 'SOLD OUT'}
                  />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono font-bold text-violet-400">
                    {formatCurrency(tier.price)}
                  </span>
                  <span>Total Available: {tier.totalAvailable}</span>
                  {tier.description && <span>• {tier.description}</span>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(tier)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#121216] dark:hover:bg-[#27272A]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Tier
                </button>
                <button
                  type="button"
                  disabled={tiers.length <= 1 || updateMutation.isPending}
                  onClick={() => handleDeleteTier(tier.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 dark:border-[#27272A] dark:bg-[#121216]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Ticket Tier Modal (Strict DTO fields only: name, price, totalAvailable, description) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-violet-500/40 bg-[#121216] p-6 text-zinc-100 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">
                  {editingTier ? 'Update Ticket Tier' : 'Add Ticket Tier'}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Configure tier name, price, available inventory, and description.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-[#18181F] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTier} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Tier Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={tierForm.name}
                  onChange={(e) => setTierForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="VIP Backstage Pass"
                  className="mt-1.5 w-full rounded-xl border border-[#27272A] bg-[#18181F] px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Price (₹) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={tierForm.price}
                    onChange={(e) => setTierForm((f) => ({ ...f, price: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-[#27272A] bg-[#18181F] px-3.5 py-2.5 font-mono text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Total Available <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={tierForm.totalAvailable}
                    onChange={(e) =>
                      setTierForm((f) => ({ ...f, totalAvailable: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#27272A] bg-[#18181F] px-3.5 py-2.5 font-mono text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Tier Description
                </label>
                <textarea
                  rows={3}
                  value={tierForm.description}
                  onChange={(e) => setTierForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Includes backstage lounge access and priority entrance."
                  className="mt-1.5 w-full rounded-xl border border-[#27272A] bg-[#18181F] px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#27272A] px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-[#18181F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
                >
                  {updateMutation.isPending
                    ? 'Saving...'
                    : editingTier
                    ? 'Update Ticket Tier'
                    : 'Create Tier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

