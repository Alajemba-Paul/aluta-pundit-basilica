import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, PenLine, X } from 'lucide-react';
import { FALLBACK_GUESTBOOK_ENTRIES, type GuestbookEntry } from '../data/museumData';

interface GuestbookSectionProps {
  onToast: (message: string) => void;
}

export function GuestbookSection({ onToast }: GuestbookSectionProps) {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'live' | 'local-preview'>('local-preview');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/guestbook', { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('API unavailable');
        const data = (await res.json()) as { entries?: GuestbookEntry[] };
        if (active && Array.isArray(data.entries)) {
          setEntries(data.entries.length > 0 ? data.entries : FALLBACK_GUESTBOOK_ENTRIES);
          setMode('live');
          setLoading(false);
          return;
        }
      } catch {
        // graceful fallback for local preview / unbound D1
      }
      if (!active) return;
      try {
        const saved = localStorage.getItem('ptp_guestbook_local');
        if (saved) {
          const parsed = JSON.parse(saved) as GuestbookEntry[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setEntries(parsed);
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore storage errors
      }
      setEntries(FALLBACK_GUESTBOOK_ENTRIES);
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanName = name.trim().slice(0, 40);
    const cleanMsg = message.trim().slice(0, 140);
    if (!cleanName) {
      setErrorMsg('Please enter your name.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, message: cleanMsg }),
      });

      if (res.status === 409) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(data.error ?? 'Your mark is already inscribed on the wall.');
        return;
      }

      if (res.ok) {
        const data = (await res.json()) as { entry: GuestbookEntry };
        setEntries((prev) => [data.entry, ...prev]);
        setMode('live');
        setName('');
        setMessage('');
        setSuccessMsg('Signed.');
        onToast('Signature added to the wall');
        window.setTimeout(() => setModalOpen(false), 650);
        return;
      }

      if (res.status === 404 || res.status === 503) {
        throw new Error('UNBOUND_D1');
      }

      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(errData.error ?? 'Unable to save signature.');
    } catch {
      if (localStorage.getItem('ptp_guestbook_signed_local') === '1') {
        setErrorMsg('Your mark is already inscribed on the wall.');
        return;
      }
      const localEntry: GuestbookEntry = {
        id: `local-${Date.now()}`,
        name: cleanName,
        message: cleanMsg,
        created_at: new Date().toISOString(),
      };
      const next = [localEntry, ...entries];
      setEntries(next);
      localStorage.setItem('ptp_guestbook_local', JSON.stringify(next));
      localStorage.setItem('ptp_guestbook_signed_local', '1');
      setName('');
      setMessage('');
      setSuccessMsg('Saved locally (D1 not bound yet).');
      onToast('Saved locally in preview mode');
      window.setTimeout(() => setModalOpen(false), 750);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
            Guestbook
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            One signature per IP address{mode === 'local-preview' ? ' · Preview storage' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setModalOpen(true);
          }}
          className="cta-shimmer press-97 inline-flex shrink-0 items-center gap-2 rounded-md bg-[#141210] px-4 py-2 text-xs font-medium text-[#F6F4EF] hover:opacity-90 dark:bg-[#F4F1EC] dark:text-[#0A0A0B]"
        >
          <PenLine className="h-3.5 w-3.5" />
          <span>Sign the wall</span>
        </button>
      </div>

      {/* Signature Wall Grid */}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton-surface h-24 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {entries.map((entry, idx) => (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, filter: 'blur(4px)', y: 8 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              transition={{
                duration: 0.28,
                delay: Math.min(idx * 0.03, 0.24),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-lg bg-[var(--surface)] p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {entry.name}
                </h3>
                <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--text-secondary)]">
                  {new Date(entry.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
              </div>
              {entry.message && (
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {entry.message}
                </p>
              )}
            </motion.article>
          ))}
        </div>
      )}

      {/* Modal Form — scale from 0.95 (never 0), 200ms enter / 160ms exit */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div
              key="gb-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[3px]"
            />
            <motion.div
              key="gb-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Sign the Guestbook"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
                y: 8,
                transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
              }}
              className="fixed inset-x-4 bottom-6 z-[60] mx-auto max-w-md rounded-xl bg-[var(--surface)] p-6 shadow-2xl md:bottom-auto md:top-[22vh]"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Leave your mark
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Privacy-safe SHA-256 IP verification
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                  className="press-97 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-secondary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="gb-name" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Name
                  </label>
                  <input
                    id="gb-name"
                    type="text"
                    required
                    maxLength={40}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-md bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="gb-msg" className="text-xs font-medium text-[var(--text-secondary)]">
                      Message (optional)
                    </label>
                    <span className="font-mono text-[10px] tabular-nums text-[var(--text-secondary)]">
                      {message.length}/140
                    </span>
                  </div>
                  <textarea
                    id="gb-msg"
                    rows={3}
                    maxLength={140}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Short note"
                    className="w-full resize-none rounded-md bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>

                {errorMsg && (
                  <p className="flex items-center gap-2 rounded-md bg-[#E0533C]/12 px-3 py-2 text-xs text-[#E0533C]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </p>
                )}

                {successMsg && (
                  <p className="flex items-center gap-2 rounded-md bg-[#D4AF37]/12 px-3 py-2 text-xs text-[#D4AF37]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{successMsg}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="cta-shimmer press-97 w-full rounded-md bg-[#141210] py-2.5 text-xs font-semibold text-[#F6F4EF] disabled:opacity-50 dark:bg-[#F4F1EC] dark:text-[#0A0A0B]"
                >
                  {submitting ? 'Signing…' : 'Sign the wall'}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
