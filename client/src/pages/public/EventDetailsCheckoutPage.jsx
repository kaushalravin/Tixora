import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner';
import { getPublishedEvent, purchaseTicket } from '../../api/tixoraApi';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import { EventStatusEnum } from '../../constants/enums';
import { formatCurrency, formatDateTime, getDeterministicGradient } from '../../utils/formatters';

export default function EventDetailsCheckoutPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const [selectedTierId, setSelectedTierId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [copiedVenue, setCopiedVenue] = useState(false);

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['published-event', eventId],
    queryFn: () => getPublishedEvent(eventId),
    enabled: Boolean(eventId),
  });

  const ticketTypes = event?.ticketTypes || [];

  useEffect(() => {
    if (ticketTypes.length > 0 && !selectedTierId) {
      const firstAvailable = ticketTypes.find((t) => (t.totalAvailable ?? 0) > 0) || ticketTypes[0];
      setSelectedTierId(firstAvailable.id);
    }
  }, [ticketTypes, selectedTierId]);

  const selectedTier = useMemo(
    () => ticketTypes.find((t) => t.id === selectedTierId) || null,
    [ticketTypes, selectedTierId]
  );

  const maxPurchasable = Math.max(0, Math.min(10, selectedTier?.totalAvailable ?? 0));

  useEffect(() => {
    if (maxPurchasable > 0 && quantity > maxPurchasable) {
      setQuantity(maxPurchasable);
    } else if (maxPurchasable === 0) {
      setQuantity(1);
    }
  }, [maxPurchasable, quantity]);

  const purchaseMutation = useMutation({
    mutationFn: async () => {
      for (let i = 0; i < quantity; i += 1) {
        await purchaseTicket(eventId, selectedTier.id);
      }
    },
    onSuccess: () => {
      toast.success(
        `Issued ${quantity} ${selectedTier?.name || 'ticket'}${quantity > 1 ? 's' : ''} to your wallet!`
      );
      queryClient.invalidateQueries({ queryKey: ['published-event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
      navigate('/my-tickets');
    },
  });

  const handleCopyVenue = () => {
    if (!event?.venue) return;
    navigator.clipboard?.writeText(event.venue);
    setCopiedVenue(true);
    toast.success('Venue address copied');
    setTimeout(() => setCopiedVenue(false), 2000);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to purchase tickets.');
      navigate('/login');
      return;
    }
    if (!selectedTier || (selectedTier.totalAvailable ?? 0) <= 0) {
      toast.error('Please select an available ticket tier.');
      return;
    }
    purchaseMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-zinc-200 dark:bg-[#18181F]" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-[#121216] lg:col-span-8" />
          <div className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-[#121216] lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-10 text-center">
        <h2 className="text-lg font-bold text-rose-400">Event Not Found</h2>
        <p className="mt-1 text-sm text-zinc-400">
          This event may have been unpublished or removed.
        </p>
        <Link
          to="/events"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const orderTotal = (selectedTier?.price ?? 0) * quantity;

  return (
    <div className="space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-violet-400 dark:text-zinc-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore Events
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column (65%) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Event Header Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216] sm:p-8">
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${getDeterministicGradient(
                event.id
              )} opacity-50`}
            />
            <div className="relative z-10 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={EventStatusEnum.PUBLISHED} />
                <span className="rounded-full border border-zinc-300/40 bg-black/20 px-3 py-0.5 font-mono text-[11px] text-zinc-200">
                  ID: {event.id?.slice(0, 8)}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
                {event.name}
              </h1>
            </div>
          </div>

          {/* Schedule & Venue Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#121216]">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-400">
                <Calendar className="h-4 w-4" />
                Event Schedule
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <div>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">Starts:</span>
                  <p className="font-semibold">{formatDateTime(event.start)}</p>
                </div>
                <div>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">Ends:</span>
                  <p className="font-semibold">{formatDateTime(event.end)}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-[#27272A] dark:bg-[#121216]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  <MapPin className="h-4 w-4" />
                  Venue Location
                </span>
                <button
                  type="button"
                  onClick={handleCopyVenue}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:text-zinc-300 dark:hover:bg-[#18181F]"
                >
                  {copiedVenue ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedVenue ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-3 text-sm font-semibold leading-relaxed">{event.venue}</p>
            </div>
          </div>

          {/* Ticket Tiers Overview */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216]">
            <h2 className="text-base font-bold">Available Ticket Tiers</h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Select a tier on the right to issue your digital QR pass immediately.
            </p>
            <div className="mt-4 space-y-3">
              {ticketTypes.map((tier) => (
                <div
                  key={tier.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-[#27272A] dark:bg-[#18181F] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="font-semibold">{tier.name}</div>
                    {tier.description && (
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {tier.description}
                      </p>
                    )}
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="font-mono text-base font-bold text-violet-400">
                      {formatCurrency(tier.price)}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {tier.totalAvailable > 0
                        ? `${tier.totalAvailable} remaining`
                        : 'SOLD OUT'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (35% Sticky Checkout Panel) */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-[#27272A] dark:bg-[#121216]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Select Tickets</h2>
              <Ticket className="h-5 w-5 text-violet-400" />
            </div>

            <div className="mt-4 space-y-2.5">
              {ticketTypes.map((tier) => {
                const soldOut = (tier.totalAvailable ?? 0) <= 0;
                const isSelected = selectedTierId === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={soldOut}
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      soldOut
                        ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 opacity-50 dark:border-[#27272A] dark:bg-[#18181F]'
                        : isSelected
                        ? 'border-violet-500 bg-violet-600/10 ring-1 ring-violet-500/40'
                        : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-[#27272A] dark:bg-[#18181F] dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{tier.name}</span>
                      <span className="font-mono text-sm font-bold text-violet-400">
                        {formatCurrency(tier.price)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="line-clamp-1">{tier.description || 'Standard entry'}</span>
                      <span
                        className={`shrink-0 font-semibold ${
                          soldOut ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {soldOut ? 'SOLD OUT' : `${tier.totalAvailable} left`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quantity Stepper */}
            {selectedTier && (selectedTier.totalAvailable ?? 0) > 0 && (
              <div className="mt-5 flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-[#27272A] dark:bg-[#18181F]">
                <span className="text-sm font-medium">Quantity</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 disabled:opacity-40 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-200"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono text-sm font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxPurchasable, q + 1))}
                    disabled={quantity >= maxPurchasable}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 disabled:opacity-40 dark:border-[#27272A] dark:bg-[#121216] dark:text-zinc-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Total */}
            <div className="mt-5 border-t border-zinc-200 pt-4 dark:border-[#27272A]">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Order Total</span>
                <span className="font-mono text-xl font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(orderTotal)}
                </span>
              </div>

              <button
                type="button"
                disabled={
                  purchaseMutation.isPending ||
                  !selectedTier ||
                  (selectedTier.totalAvailable ?? 0) <= 0
                }
                onClick={handleCheckout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {purchaseMutation.isPending
                  ? 'Issuing Ticket...'
                  : isAuthenticated
                  ? 'Confirm & Issue Ticket'
                  : 'Sign In to Issue Ticket'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

