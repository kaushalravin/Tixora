import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toPng } from 'html-to-image';
import { Calendar, Check, Copy, Download, MapPin, QrCode, X } from 'lucide-react';
import { toast } from 'sonner';
import { getMyTicket, getMyTicketQrCodeBlob } from '../../api/tixoraApi';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../common/StatusBadge';
import { QrCodeStatusEnum, TicketStatusEnum } from '../../constants/enums';
import { formatDateTime } from '../../utils/formatters';

export default function QrPassModal({ ticketId, onClose }) {
  const { user } = useAuth();
  const passCardRef = useRef(null);
  const [qrUrl, setQrUrl] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const { data: ticket, isLoading: loadingTicket } = useQuery({
    queryKey: ['my-ticket', ticketId],
    queryFn: () => getMyTicket(ticketId),
    enabled: Boolean(ticketId),
  });

  const { data: qrBlob, isLoading: loadingQr, isError: qrError } = useQuery({
    queryKey: ['my-ticket-qr', ticketId],
    queryFn: () => getMyTicketQrCodeBlob(ticketId),
    enabled: Boolean(ticketId),
  });

  useEffect(() => {
    if (!qrBlob) return undefined;
    const objectUrl = URL.createObjectURL(qrBlob);
    setQrUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [qrBlob]);

  if (!ticketId) return null;

  const isCancelled = ticket?.status === TicketStatusEnum.CANCELLED;
  const qrStatus = isCancelled ? QrCodeStatusEnum.EXPIRED : QrCodeStatusEnum.ACTIVE;

  const handleCopyUuid = () => {
    navigator.clipboard?.writeText(ticketId);
    setCopiedId(true);
    toast.success('Ticket UUID copied');
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleDownloadPng = async () => {
    if (!passCardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(passCardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#121216',
      });
      const link = document.createElement('a');
      link.download = `tixora-pass-${ticketId.slice(0, 8)}.png`;
      link.href = dataUrl;
      link.click();
      toast.success('Digital pass downloaded as PNG');
    } catch {
      toast.error('Failed to export PNG pass');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR pass"
          className="absolute -right-2 -top-2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#27272A] bg-[#18181F] text-zinc-300 shadow-lg hover:bg-[#27272A] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div
          ref={passCardRef}
          className="overflow-hidden rounded-2xl border border-violet-500/40 bg-[#121216] text-zinc-100 shadow-2xl shadow-violet-950/50"
        >
          {/* Violet Gradient Header */}
          <div className="bg-gradient-to-r from-violet-700/40 via-indigo-700/30 to-cyan-600/20 px-6 py-5 text-center border-b border-[#27272A]">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet-300">
              Digital Entrance Pass
            </p>
            <h2 className="mt-1.5 text-lg font-extrabold tracking-tight text-white">
              {loadingTicket ? 'Loading event...' : ticket?.eventName || 'Tixora Event'}
            </h2>
            {ticket?.eventVenue && (
              <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs text-zinc-300">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                {ticket.eventVenue}
              </p>
            )}
            {ticket?.eventStart && (
              <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-violet-400" />
                {formatDateTime(ticket.eventStart)}
              </p>
            )}
            {ticket?.name && (
              <div className="mt-3 inline-flex rounded-full border border-violet-400/30 bg-violet-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-200">
                {ticket.name}
              </div>
            )}
          </div>

          {/* QR Container */}
          <div className="flex flex-col items-center px-6 py-6">
            <div className="relative rounded-2xl bg-white p-4 shadow-xl">
              {loadingQr ? (
                <div className="flex h-44 w-44 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" />
                </div>
              ) : qrError || !qrUrl ? (
                <div className="flex h-44 w-44 flex-col items-center justify-center text-zinc-500">
                  <QrCode className="h-10 w-10" />
                  <span className="mt-2 text-xs font-medium">QR unavailable</span>
                </div>
              ) : (
                <img
                  src={qrUrl}
                  alt={`QR code for ticket ${ticketId}`}
                  className="h-44 w-44 object-contain"
                />
              )}
            </div>

            <div className="mt-4">
              <StatusBadge
                status={qrStatus}
                label={
                  qrStatus === QrCodeStatusEnum.ACTIVE
                    ? 'QR CODE ACTIVE — READY AT GATE'
                    : 'QR CODE EXPIRED'
                }
              />
            </div>

            {/* Ticket UUID Copy Box */}
            <div className="mt-5 w-full rounded-xl border border-[#27272A] bg-[#18181F] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Ticket UUID
                  </div>
                  <div className="truncate font-mono text-xs text-zinc-200">{ticketId}</div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUuid}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#27272A] bg-[#121216] text-zinc-300 hover:bg-[#27272A] hover:text-white"
                  title="Copy Ticket UUID"
                >
                  {copiedId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Pass Holder */}
            <div className="mt-4 flex w-full items-center justify-between text-xs">
              <div>
                <span className="text-zinc-500">Pass Holder: </span>
                <span className="font-semibold text-white">{user?.name || 'Attendee'}</span>
              </div>
              {ticket?.status && <StatusBadge status={ticket.status} />}
            </div>
          </div>
        </div>

        {/* Download Button (outside ref so button isn't captured if undesired, or clean below) */}
        <button
          type="button"
          disabled={downloading || loadingTicket}
          onClick={handleDownloadPng}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          {downloading ? 'Exporting PNG...' : 'Download PNG Pass'}
        </button>
      </div>
    </div>
  );
}

