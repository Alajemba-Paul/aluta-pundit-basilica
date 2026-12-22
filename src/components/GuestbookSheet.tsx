import { FormEvent, useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import {
  FALLBACK_GUESTBOOK_ENTRIES,
  type GuestbookEntry,
} from '../data/museumData';

const LOCAL_ENTRIES_KEY = 'ptp_pinboard_guestbook_entries_v1';
const LOCAL_SIGNED_KEY = 'ptp_pinboard_guestbook_signed_v1';

interface GuestbookSheetProps {
  variant?: 'pin' | 'list';
  highlighted?: boolean;
  dimmed?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
  onToast?: (message: string) => void;
}

function loadLocalEntries(): GuestbookEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_ENTRIES_KEY);
    if (!raw) return FALLBACK_GUESTBOOK_ENTRIES;
    const parsed = JSON.parse(raw) as GuestbookEntry[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : FALLBACK_GUESTBOOK_ENTRIES;
  } catch {
    return FALLBACK_GUESTBOOK_ENTRIES;
  }
}

function saveLocalEntries(entries: GuestbookEntry[]) {
  try {
    window.localStorage.setItem(LOCAL_ENTRIES_KEY, JSON.stringify(entries.slice(0, 80)));
  } catch {
    // Ignore storage quota issues in restricted browsers.
  }
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function GuestbookSheet({
  variant = 'pin',
  highlighted = false,
  dimmed = false,
  onEnter,
  onLeave,
  onToast,
}: GuestbookSheetProps) {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingLocal, setUsingLocal] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch('/api/guestbook', { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('fallback');
        const data = (await res.json()) as { entries?: GuestbookEntry[] };
        if (!active) return;
        const rows = Array.isArray(data.entries) && data.entries.length > 0
          ? data.entries
          : FALLBACK_GUESTBOOK_ENTRIES;
        setEntries(rows);
        setUsingLocal(false);
      } catch {
        if (!active) return;
        setEntries(loadLocalEntries());
        setUsingLocal(true);
        try {
          if (window.localStorage.getItem(LOCAL_SIGNED_KEY) === '1') {
            setSigned(true);
          }
        } catch {
          // ignore
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim().slice(0, 40);
    const cleanMessage = message.trim().slice(0, 140);
    if (!cleanName) {
      setStatusError('Enter your name (max 40 characters).');
      return;
    }

    setSubmitting(true);
    setStatusError(null);

    if (!usingLocal) {
      try {
        const res = await fetch('/api/guestbook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: cleanName, message: cleanMessage }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          entry?: GuestbookEntry;
          error?: string;
        };

        if (res.status === 409) {
          setStatusError('You already signed this sheet.');
          setSigned(true);
          setSubmitting(false);
          return;
        }

        if (res.ok && payload.entry) {
          setEntries((prev) => [payload.entry as GuestbookEntry, ...prev]);
          setName('');
          setMessage('');
          setSigned(true);
          onToast?.('Signature added to the sheet.');
          setSubmitting(false);
          return;
        }

        if (res.status !== 404 && res.status !== 503) {
          setStatusError(payload.error ?? 'Could not save signature.');
          setSubmitting(false);
          return;
        }

        setUsingLocal(true);
      } catch {
        setUsingLocal(true);
      }
    }

    // Local preview fallback when Cloudflare D1 isn't bound yet.
    try {
      if (window.localStorage.getItem(LOCAL_SIGNED_KEY) === '1') {
        setStatusError('You already signed this sheet.');
        setSigned(true);
        setSubmitting(false);
        return;
      }
    } catch {
      // ignore
    }

    const entry: GuestbookEntry = {
      id: `local-${Date.now()}`,
      name: cleanName,
      message: cleanMessage,
      created_at: new Date().toISOString(),
    };
    const next = [entry, ...entries.filter((item) => item.id !== 'seed-1')];
    setEntries(next.length > 0 ? next : [entry]);
    saveLocalEntries(next);
    try {
      window.localStorage.setItem(LOCAL_SIGNED_KEY, '1');
    } catch {
      // ignore
    }
    setName('');
    setMessage('');
    setSigned(true);
    onToast?.('Saved locally (preview mode).');
    setSubmitting(false);
  }

  const isPin = variant === 'pin';

  return (
    <section
      aria-label="Guestbook sheet"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onPointerDown={(e) => {
        if (isPin) e.stopPropagation();
      }}
      onWheel={(e) => {
        if (isPin) e.stopPropagation();
      }}
      className={[
        'archival-paper relative flex flex-col select-text',
        isPin ? 'h-[222px] w-[290px]' : 'w-full max-w-xl',
        highlighted ? 'ring-1 ring-[#E0533C]' : '',
      ].join(' ')}
      style={{
        opacity: dimmed ? 0.45 : 1,
        transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Top-center pin dot */}
      {isPin && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1B140E]/40"
          style={{
            backgroundColor: highlighted ? '#E0533C' : '#D4AF37',
          }}
        />
      )}

      {/* Header rule */}
      <div className="flex items-baseline justify-between border-b border-[#1B140E]/15 px-3 py-2">
        <h3 className="font-display text-[12px] font-semibold tracking-[0.06em] text-[#1B140E]">
          Guestbook
        </h3>
        <span className="text-[10px] text-[#5C4E3F] tabular-nums">
          {usingLocal ? 'Preview sheet' : `${entries.length} signed`}
        </span>
      </div>

      {/* Ruled scrollable signatures */}
      <div
        className={[
          'archival-ruled sheet-scroll flex-1 px-3 py-1',
          isPin ? 'min-h-[82px]' : 'max-h-[260px] min-h-[120px]',
        ].join(' ')}
      >
        {loading ? (
          <div className="space-y-2 py-2">
            <div className="h-3 w-2/3 rounded bg-[#1B140E]/10" />
            <div className="h-3 w-1/2 rounded bg-[#1B140E]/10" />
          </div>
        ) : (
          <ul className="divide-y divide-transparent">
            {entries.map((entry) => (
              <li key={entry.id} className="min-h-[28px] py-0.5 text-[11px] leading-[1.35]">
                <span className="font-semibold text-[#1B140E]">{entry.name}</span>
                {entry.created_at && (
                  <span className="ml-1.5 text-[10px] text-[#5C4E3F]">
                    {formatShortDate(entry.created_at)}
                  </span>
                )}
                {entry.message && (
                  <span className="block text-[11px] text-[#3B3025]">{entry.message}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Inline sign form */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#1B140E]/15 bg-[#EFE9DD] px-2.5 py-2"
      >
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            aria-label="Your name"
            disabled={submitting}
            className="min-w-0 flex-1 rounded-[4px] border border-[#1B140E]/20 bg-[#FAF6F0] px-2 py-1 text-[16px] leading-tight text-[#1B140E] placeholder:text-[#7A6B5A] focus:border-[#1B140E]/50 focus:outline-none sm:text-[11px]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="ctrl-press inline-flex h-[28px] shrink-0 items-center justify-center gap-1 rounded-[4px] bg-[#1B140E] px-2.5 text-[11px] font-medium text-[#F4EFE6] disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.75} />
            ) : signed ? (
              <>
                <Check className="h-3 w-3" strokeWidth={2} />
                <span>Sign</span>
              </>
            ) : (
              <span>Sign</span>
            )}
          </button>
        </div>
        <input
          type="text"
          value={message}
          maxLength={140}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Short note (optional)"
          aria-label="Short note (optional)"
          disabled={submitting}
          className="mt-1.5 w-full rounded-[4px] border border-[#1B140E]/15 bg-[#FAF6F0] px-2 py-1 text-[16px] leading-tight text-[#1B140E] placeholder:text-[#7A6B5A] focus:border-[#1B140E]/45 focus:outline-none sm:text-[11px]"
        />
        {statusError && (
          <p role="alert" className="mt-1 text-[10px] font-medium text-[#9A2C1D]">
            {statusError}
          </p>
        )}
      </form>
    </section>
  );
}
