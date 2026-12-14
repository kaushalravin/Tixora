import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useMutation } from '@tanstack/react-query';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Keyboard,
  Pause,
  Play,
  QrCode,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { validateTicket } from '../../api/tixoraApi';
import StatusBadge from '../../components/common/StatusBadge';
import {
  TicketValidationMethodEnum,
  TicketValidationStatusEnum,
} from '../../constants/enums';
import { truncateUuid } from '../../utils/formatters';

const SCANNER_ELEMENT_ID = 'tixora-qr-reader';
const DEBOUNCE_MS = 2500;

export default function GateScannerPage() {
  const [mode, setMode] = useState(TicketValidationMethodEnum.QR_SCAN);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [verdict, setVerdict] = useState(null);
  const [auditLog, setAuditLog] = useState([]);

  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });

  const validationMutation = useMutation({
    mutationFn: ({ id, method }) => validateTicket({ id, method }),
    onSuccess: (data, variables) => {
      const entry = {
        ticketId: data?.ticketId || variables.id,
        status: data?.status || TicketValidationStatusEnum.INVALID,
        method: variables.method,
        timestamp: new Date().toLocaleTimeString(),
      };
      setVerdict(entry);
      setAuditLog((prev) => [entry, ...prev].slice(0, 50));

      if (entry.status === TicketValidationStatusEnum.VALID) {
        toast.success('ACCESS GRANTED — Valid ticket');
      } else if (entry.status === TicketValidationStatusEnum.EXPIRED) {
        toast.warning('TICKET EXPIRED');
      } else {
        toast.error('ACCESS DENIED — Invalid ticket');
      }
    },
    onError: (err, variables) => {
      const entry = {
        ticketId: variables.id,
        status: TicketValidationStatusEnum.INVALID,
        method: variables.method,
        timestamp: new Date().toLocaleTimeString(),
        error: err.apiMessage || 'Validation failed',
      };
      setVerdict(entry);
      setAuditLog((prev) => [entry, ...prev].slice(0, 50));
      toast.error(entry.error);
    },
  });

  const handleDecodedCode = useCallback(
    (decodedText) => {
      const cleaned = String(decodedText || '').trim();
      if (!cleaned) return;

      const now = Date.now();
      if (
        lastScanRef.current.code === cleaned &&
        now - lastScanRef.current.time < DEBOUNCE_MS
      ) {
        return;
      }
      lastScanRef.current = { code: cleaned, time: now };

      validationMutation.mutate({
        id: cleaned,
        method: TicketValidationMethodEnum.QR_SCAN,
      });
    },
    [validationMutation]
  );

  // Discover cameras when entering QR_SCAN mode
  useEffect(() => {
    if (mode !== TicketValidationMethodEnum.QR_SCAN) return undefined;
    let active = true;

    Html5Qrcode.getCameras()
      .then((devices) => {
        if (!active) return;
        setCameras(devices || []);
        if (devices && devices.length > 0) {
          setSelectedCameraId((prev) => prev || devices[0].id);
          setCameraError('');
        } else {
          setCameraError('No camera device detected. Use Manual Ticket Code entry.');
        }
      })
      .catch(() => {
        if (!active) return;
        setCameraError('Camera permission denied or unavailable. Use Manual Ticket Code entry.');
      });

    return () => {
      active = false;
    };
  }, [mode]);

  // Start / stop Html5Qrcode stream
  useEffect(() => {
    if (mode !== TicketValidationMethodEnum.QR_SCAN || !selectedCameraId || isPaused) {
      return undefined;
    }

    const html5QrCode = new Html5Qrcode(SCANNER_ELEMENT_ID);
    scannerRef.current = html5QrCode;
    let mounted = true;

    html5QrCode
      .start(
        selectedCameraId,
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          if (mounted) handleDecodedCode(decodedText);
        },
        () => {}
      )
      .catch(() => {
        if (mounted) {
          setCameraError('Unable to start camera stream. Try switching device or Manual entry.');
        }
      });

    return () => {
      mounted = false;
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(() => {});
      }
    };
  }, [mode, selectedCameraId, isPaused, handleDecodedCode]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const cleaned = manualCode.trim();
    if (!cleaned) return;
    validationMutation.mutate({
      id: cleaned,
      method: TicketValidationMethodEnum.MANUAL,
    });
  };

  const stats = useMemo(() => {
    const total = auditLog.length;
    const valid = auditLog.filter((l) => l.status === TicketValidationStatusEnum.VALID).length;
    const rejected = total - valid;
    return { total, valid, rejected };
  }, [auditLog]);

  const verdictStyle = useMemo(() => {
    if (!verdict) {
      return {
        wrapper: 'border-zinc-200 bg-zinc-50 dark:border-[#27272A] dark:bg-[#18181F]',
        title: 'READY TO SCAN',
        subtitle: 'Scan a QR pass or enter a Ticket UUID to validate gate entry.',
        icon: QrCode,
        iconColor: 'text-violet-400',
      };
    }
    if (verdict.status === TicketValidationStatusEnum.VALID) {
      return {
        wrapper:
          'border-emerald-500/60 bg-emerald-500/15 shadow-lg shadow-emerald-500/15',
        title: 'ACCESS GRANTED',
        subtitle: 'Ticket verified and checked in.',
        icon: CheckCircle2,
        iconColor: 'text-emerald-400',
      };
    }
    if (verdict.status === TicketValidationStatusEnum.EXPIRED) {
      return {
        wrapper: 'border-amber-500/60 bg-amber-500/15 shadow-lg shadow-amber-500/15',
        title: 'TICKET EXPIRED',
        subtitle: 'QR code or ticket validity has expired.',
        icon: AlertTriangle,
        iconColor: 'text-amber-400',
      };
    }
    return {
      wrapper: 'border-rose-500/60 bg-rose-500/15 shadow-lg shadow-rose-500/15',
      title: 'ACCESS DENIED',
      subtitle: verdict.error || 'Ticket is invalid or already used.',
      icon: XCircle,
      iconColor: 'text-rose-400',
    };
  }, [verdict]);

  const VerdictIcon = verdictStyle.icon;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Panel: Scanner Station (50%) */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216] lg:col-span-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">Scanner Station</h1>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            2.5s Debounce Active
          </span>
        </div>

        {/* Mode Toggle */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-[#27272A] dark:bg-[#18181F]">
          <button
            type="button"
            onClick={() => setMode(TicketValidationMethodEnum.QR_SCAN)}
            className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              mode === TicketValidationMethodEnum.QR_SCAN
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            <Camera className="h-4 w-4" />
            Camera QR Scan
          </button>
          <button
            type="button"
            onClick={() => setMode(TicketValidationMethodEnum.MANUAL)}
            className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              mode === TicketValidationMethodEnum.MANUAL
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            <Keyboard className="h-4 w-4" />
            Manual Ticket Code
          </button>
        </div>

        {/* Camera Viewport */}
        {mode === TicketValidationMethodEnum.QR_SCAN && (
          <div className="mt-5 space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-[#27272A] bg-[#09090B]">
              <div id={SCANNER_ELEMENT_ID} className="min-h-[280px] w-full" />

              {/* Violet Corner Brackets & Cyan Scanline */}
              {!isPaused && !cameraError && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="relative h-56 w-56">
                    <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-lg border-l-4 border-t-4 border-violet-500" />
                    <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-lg border-r-4 border-t-4 border-violet-500" />
                    <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-lg border-b-4 border-l-4 border-violet-500" />
                    <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-lg border-b-4 border-r-4 border-violet-500" />
                    <div className="animate-scanline absolute left-2 right-2 h-0.5 bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
                  </div>
                </div>
              )}

              {cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#09090B]/90 p-6 text-center">
                  <Camera className="h-8 w-8 text-zinc-500" />
                  <p className="mt-3 text-xs text-zinc-400">{cameraError}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {cameras.length > 0 && (
                <select
                  value={selectedCameraId}
                  onChange={(e) => setSelectedCameraId(e.target.value)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium dark:border-[#27272A] dark:bg-[#18181F]"
                >
                  {cameras.map((cam, idx) => (
                    <option key={cam.id} value={cam.id}>
                      {cam.label || `Camera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-100 dark:border-[#27272A] dark:hover:bg-[#18181F]"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-emerald-400" />
                    Resume Scanner
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-amber-400" />
                    Pause Scanner
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Manual Ticket ID Entry */}
        <form onSubmit={handleManualSubmit} className="mt-5 space-y-2">
          <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Manual Ticket / QR UUID Entry
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 font-mono text-xs focus:border-violet-500 focus:outline-none dark:border-[#27272A] dark:bg-[#18181F]"
              required
            />
            <button
              type="submit"
              disabled={validationMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {validationMutation.isPending ? 'Checking...' : 'Validate Entry'}
            </button>
          </div>
        </form>
      </section>

      {/* Right Panel: Live Verdict & Gate Audit Log (50%) */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#121216] lg:col-span-6">
        <h2 className="text-lg font-bold">Live Verdict &amp; Gate Audit Log</h2>

        {/* Live Verdict Card */}
        <div className={`mt-4 rounded-2xl border p-6 transition ${verdictStyle.wrapper}`}>
          <div className="flex items-start gap-4">
            <VerdictIcon className={`h-9 w-9 shrink-0 ${verdictStyle.iconColor}`} />
            <div className="min-w-0 flex-1">
              <h3 className={`text-2xl font-extrabold tracking-tight ${verdictStyle.iconColor}`}>
                {verdictStyle.title}
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-300">
                {verdictStyle.subtitle}
              </p>

              {verdict && (
                <div className="mt-4 space-y-1.5 border-t border-black/10 pt-3 dark:border-white/10">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400">Ticket ID:</span>
                    <span className="font-mono font-semibold">{verdict.ticketId}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400">Method / Time:</span>
                    <span className="font-mono">
                      {verdict.method} • {verdict.timestamp}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Session Stats */}
        <div className="mt-5 flex items-center justify-between border-b border-zinc-200 pb-3 text-xs font-semibold dark:border-[#27272A]">
          <span>Total Scans: {stats.total}</span>
          <div className="flex items-center gap-4">
            <span className="text-emerald-400">VALID: {stats.valid}</span>
            <span className="text-rose-400">REJECTED: {stats.rejected}</span>
          </div>
        </div>

        {/* Audit Log */}
        <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
          {auditLog.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              No scans recorded in this session yet.
            </p>
          ) : (
            auditLog.map((item, idx) => (
              <div
                key={`${item.ticketId}-${idx}`}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs dark:border-[#27272A] dark:bg-[#18181F]"
              >
                <div className="min-w-0">
                  <div className="font-mono font-semibold">{truncateUuid(item.ticketId)}</div>
                  <div className="text-[11px] text-zinc-500">{item.timestamp}</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="rounded border border-zinc-300 px-2 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-[#27272A] dark:text-zinc-400">
                    {item.method}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

