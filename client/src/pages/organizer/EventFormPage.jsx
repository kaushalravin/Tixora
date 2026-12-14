import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useFieldArray, useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  createOrganizerEvent,
  getOrganizerEvent,
  updateOrganizerEvent,
} from '../../api/tixoraApi';
import { EventStatusEnum } from '../../constants/enums';
import { toDatetimeLocalValue, toLocalDateTimePayload } from '../../utils/formatters';

export default function EventFormPage() {
  const { eventId } = useParams();
  const isEdit = Boolean(eventId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState('');

  const { data: existingEvent, isLoading: loadingEvent } = useQuery({
    queryKey: ['organizer-event', eventId],
    queryFn: () => getOrganizerEvent(eventId),
    enabled: isEdit,
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      venue: '',
      status: EventStatusEnum.DRAFT,
      start: '',
      end: '',
      salesStart: '',
      salesEnd: '',
      ticketTypes: [
        {
          id: null,
          name: 'General Admission',
          price: 499,
          totalAvailable: 100,
          description: '',
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'ticketTypes',
  });

  useEffect(() => {
    if (isEdit && existingEvent) {
      reset({
        name: existingEvent.name || '',
        venue: existingEvent.venue || '',
        status: existingEvent.status || EventStatusEnum.DRAFT,
        start: toDatetimeLocalValue(existingEvent.start),
        end: toDatetimeLocalValue(existingEvent.end),
        salesStart: toDatetimeLocalValue(existingEvent.salesStart),
        salesEnd: toDatetimeLocalValue(existingEvent.salesEnd),
        ticketTypes:
          existingEvent.ticketTypes?.length > 0
            ? existingEvent.ticketTypes.map((t) => ({
                id: t.id || null,
                name: t.name || '',
                price: t.price ?? 0,
                totalAvailable: t.totalAvailable ?? 0,
                description: t.description || '',
              }))
            : [
                {
                  id: null,
                  name: 'General Admission',
                  price: 499,
                  totalAvailable: 100,
                  description: '',
                },
              ],
      });
    }
  }, [isEdit, existingEvent, reset]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEdit ? updateOrganizerEvent(eventId, payload) : createOrganizerEvent(payload),
    onSuccess: (saved) => {
      toast.success(isEdit ? 'Event updated successfully' : 'Event created successfully');
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
      if (isEdit) {
        queryClient.invalidateQueries({ queryKey: ['organizer-event', eventId] });
      }
      navigate(`/organizer/events/${saved?.id || eventId || ''}`);
    },
    onError: (err) => {
      setServerError(err.apiMessage || 'Failed to save event');
    },
  });

  const startVal = watch('start');
  const salesStartVal = watch('salesStart');
  const currentStatus = watch('status');

  const onSubmit = (formData) => {
    setServerError('');
    const payload = {
      ...(isEdit ? { id: eventId } : {}),
      name: formData.name.trim(),
      venue: formData.venue.trim(),
      status: formData.status,
      start: toLocalDateTimePayload(formData.start),
      end: toLocalDateTimePayload(formData.end),
      salesStart: toLocalDateTimePayload(formData.salesStart),
      salesEnd: toLocalDateTimePayload(formData.salesEnd),
      ticketTypes: formData.ticketTypes.map((t) => ({
        ...(isEdit && t.id ? { id: t.id } : {}),
        name: t.name.trim(),
        price: Number(t.price),
        totalAvailable: Number(t.totalAvailable),
        description: t.description?.trim() || '',
      })),
    };
    mutation.mutate(payload);
  };

  if (isEdit && loadingEvent) {
    return (
      <div className="h-96 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-[#27272A] dark:bg-[#121216]" />
    );
  }

  const statusOptions = isEdit
    ? Object.values(EventStatusEnum)
    : [EventStatusEnum.DRAFT, EventStatusEnum.PUBLISHED];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-24">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to={isEdit ? `/organizer/events/${eventId}` : '/organizer/events'}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-violet-400 dark:text-zinc-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEdit ? 'Back to Event Tier Manager' : 'Back to My Events'}
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {isEdit ? `Edit Event: ${existingEvent?.name || ''}` : 'Create New Event'}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Configure core details, schedule, sales window, and ticket tiers.
          </p>
        </div>
      </div>

      {serverError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
          {serverError}
        </div>
      )}

      {/* Core Event Details */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216]">
        <h2 className="text-base font-bold">Core Event Details</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Event Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              {...register('name', { required: 'Event name is required' })}
              placeholder="Neon Horizon Music Festival 2026"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#18181F]"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Venue / Location <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              {...register('venue', { required: 'Venue information is required' })}
              placeholder="Bengaluru Exhibition Grounds, Hall 4"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#18181F]"
            />
            {errors.venue && <p className="mt-1 text-xs text-rose-400">{errors.venue.message}</p>}
          </div>
        </div>

        {/* Status Radio Selector */}
        <div className="mt-5">
          <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            Event Status <span className="text-rose-400">*</span>
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {statusOptions.map((status) => (
              <label
                key={status}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  currentStatus === status
                    ? 'border-violet-500 bg-violet-600/15 text-violet-400'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-[#27272A] dark:bg-[#18181F] dark:text-zinc-400'
                }`}
              >
                <input type="radio" value={status} {...register('status')} className="sr-only" />
                {status}
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Schedule & Sales Window */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216]">
        <h2 className="text-base font-bold">Event Schedule &amp; Ticket Sales Window</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Start Date &amp; Time
            </label>
            <input
              type="datetime-local"
              {...register('start')}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#18181F]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              End Date &amp; Time
            </label>
            <input
              type="datetime-local"
              {...register('end', {
                validate: (val) =>
                  !val ||
                  !startVal ||
                  new Date(val) >= new Date(startVal) ||
                  'End time must be after start time',
              })}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#18181F]"
            />
            {errors.end && <p className="mt-1 text-xs text-rose-400">{errors.end.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Sales Start
            </label>
            <input
              type="datetime-local"
              {...register('salesStart')}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#18181F]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Sales End
            </label>
            <input
              type="datetime-local"
              {...register('salesEnd', {
                validate: (val) =>
                  !val ||
                  !salesStartVal ||
                  new Date(val) >= new Date(salesStartVal) ||
                  'Sales end must be after sales start',
              })}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#18181F]"
            />
            {errors.salesEnd && (
              <p className="mt-1 text-xs text-rose-400">{errors.salesEnd.message}</p>
            )}
          </div>
        </div>
      </section>

      {/* Ticket Tiers Section */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold">Ticket Tiers &amp; Inventory</h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              At least 1 ticket tier is required.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-[#27272A] dark:bg-[#18181F] md:grid-cols-12"
            >
              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold text-zinc-500">
                  Tier Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  {...register(`ticketTypes.${index}.name`, {
                    required: 'Tier name required',
                  })}
                  placeholder="VIP Pass"
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#121216]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-zinc-500">
                  Price (₹) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  {...register(`ticketTypes.${index}.price`, {
                    required: true,
                    min: { value: 0, message: 'Must be >= 0' },
                  })}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#121216]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-zinc-500">
                  Total Available <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  {...register(`ticketTypes.${index}.totalAvailable`, {
                    required: true,
                    min: { value: 0, message: 'Must be >= 0' },
                  })}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#121216]"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-[11px] font-semibold text-zinc-500">Description</label>
                <input
                  type="text"
                  {...register(`ticketTypes.${index}.description`)}
                  placeholder="Backstage lounge & priority entry"
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#121216]"
                />
              </div>

              <div className="flex items-end justify-end md:col-span-1">
                <button
                  type="button"
                  disabled={fields.length <= 1}
                  onClick={() => remove(index)}
                  title="Remove tier"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 dark:border-[#27272A]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            append({ id: null, name: '', price: 0, totalAvailable: 50, description: '' })
          }
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 py-3 text-xs font-semibold text-zinc-600 transition hover:border-violet-500 hover:text-violet-400 dark:border-[#27272A] dark:text-zinc-400"
        >
          <Plus className="h-4 w-4" />
          Add Ticket Tier
        </button>
      </section>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-[#27272A] dark:bg-[#121216]/95 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {fields.length} ticket tier{fields.length === 1 ? '' : 's'} configured
          </span>
          <div className="flex items-center gap-3">
            <Link
              to="/organizer/events"
              className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#27272A] dark:text-zinc-300 dark:hover:bg-[#18181F]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {mutation.isPending ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

