import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Feather, X } from 'lucide-react';
import type { GuestbookEntry } from '../data/museumData';
import { usePrefersReducedMotion } from '../hooks/usePreferences';
import { useMuseumStore } from '../store/useMuseumStore';

const ETCH_PARTICLES = Array.from({ length: 12 }, (_, i) => i);

export function GuestbookModal() {
  const open = useMuseumStore((s) => s.guestbookOpen);
  const setOpen = useMuseumStore((s) => s.setGuestbookOpen);
  const entries = useMuseumStore((s) => s.guestbookEntries);
  const mode = useMuseumStore((s) => s.guestbookMode);
  const newlySignedId = useMuseumStore((s) => s.newlySignedId);
  const prependEntry = useMuseumStore((s) => s.prependGuestbookEntry);
  const showToast = useMuseumStore((s) => s.showToast);
  const reducedMotion = usePrefersReducedMotion();

  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanName = name.trim().slice(0, 40);
    const cleanMsg = message.trim().slice(0, 140);

    if (!cleanName) {
      setErrorMsg('Please enter your name before signing the wall.');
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
        prependEntry(data.entry, 'live');
        setName('');
        setMessage('');
        setSuccessMsg('Your mark is now inscribed on the Visitor Wall.');
        showToast('Signature etched onto the wall');
        return;
      }

      if (res.status === 404 || res.status === 503) {
        throw new Error('UNBOUND_D1');
      }

      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(errData.error ?? 'Could not save your signature. Please try again.');
    } catch {
      const alreadySigned = localStorage.getItem('ptp_guestbook_signed_local') === '1';
      if (alreadySigned) {
        setErrorMsg('Your mark is already inscribed on the wall.');
        return;
      }
      const localEntry: GuestbookEntry = {
        id: `local-${Date.now()}`,
        name: cleanName,
        message: cleanMsg,
        created_at: new Date().toISOString(),
      };
      localStorage.setItem('ptp_guestbook_signed_local', '1');
      prependEntry(localEntry, 'local-preview');
      setName('');
      setMessage('');
      setSuccessMsg('Preview mode: saved locally until Cloudflare D1 is bound.');
      showToast('Saved locally (D1 not bound)');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Sign the Visitor Wall"
            initial={{ opacity: 0, transform: 'translate(-50%, 16px) scale(0.96)' }}
            animate={{ opacity: 1, transform: 'translate(-50%, 0px) scale(1)' }}
            exit={{ opacity: 0, transform: 'translate(-50%, 12px) scale(0.96)' }}
            transition={{ type: 'spring', stiffness: 520, damping: 32 }}
            className="glass-surface fixed bottom-4 left-1/2 z-[60] flex max-h-[86dvh] w-[calc(100%-1.5rem)] max-w-lg flex-col rounded-2xl md:bottom-auto md:top-[10dvh]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--hairline)] px-5 pb-3.5 pt-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6F1A] dark:text-[#D4AF37]">
                  South-East Alcove · Guestbook
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
                  Sign the Visitor Wall
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  One etched plaque per visitor IP · Privacy-safe SHA-256 hash
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close guestbook"
                className="specular-press hairline-border flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)]"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="sheet-scroll flex-1 space-y-5 px-5 py-4">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label htmlFor="guest-name" className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Name <span className="text-[#D4AF37]">*</span>
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    maxLength={40}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Chidi Okonkwo"
                    className="w-full rounded-xl border border-[var(--hairline)] bg-transparent px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="guest-note" className="text-xs font-medium text-[var(--text-secondary)]">
                      Message (optional)
                    </label>
                    <span className="tabular-nums text-[11px] text-[var(--text-secondary)]">
                      {message.length}/140
                    </span>
                  </div>
                  <textarea
                    id="guest-note"
                    rows={2}
                    maxLength={140}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Leave a thought or mark on the stone wall…"
                    className="w-full resize-none rounded-xl border border-[var(--hairline)] bg-transparent px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </p>
                )}

                {successMsg && (
                  <p className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{successMsg}</span>
                  </p>
                )}

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 32 }}
                  type="submit"
                  disabled={submitting}
                  className="specular-press cta-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-60"
                >
                  <Feather className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Inscribing…' : 'Sign the Wall'}</span>
                </motion.button>
              </form>

              <div className="border-t border-[var(--hairline)] pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                    Etched Signatures ({entries.length})
                  </p>
                  {mode === 'local-preview' && (
                    <span className="rounded-full border border-[var(--hairline)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                      Local Preview
                    </span>
                  )}
                </div>

                <ul className="space-y-2.5">
                  {entries.map((item) => {
                    const isNew = newlySignedId === item.id;
                    return (
                      <motion.li
                        key={item.id}
                        initial={isNew && !reducedMotion ? { opacity: 0, scale: 0.95, y: -8 } : false}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        className={`relative overflow-hidden rounded-xl border px-3.5 py-2.5 ${
                          isNew
                            ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                            : 'border-[var(--hairline)] bg-black/[0.03] dark:bg-white/[0.03]'
                        }`}
                      >
                        {/* Short gold particle etch trail when newly signed */}
                        {isNew && !reducedMotion && (
                          <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                            {ETCH_PARTICLES.map((p) => (
                              <motion.span
                                key={p}
                                initial={{
                                  opacity: 1,
                                  x: `${(p / ETCH_PARTICLES.length) * 100}%`,
                                  y: '50%',
                                  scale: 1.2,
                                }}
                                animate={{
                                  opacity: 0,
                                  y: p % 2 === 0 ? '-10%' : '115%',
                                  scale: 0.2,
                                }}
                                transition={{
                                  duration: 1.15,
                                  delay: p * 0.045,
                                  ease: [0.23, 1, 0.32, 1],
                                }}
                                className="absolute h-1.5 w-1.5 rounded-full bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]"
                              />
                            ))}
                          </span>
                        )}

                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
                            {item.name}
                          </span>
                          <span className="tabular-nums text-[10px] text-[var(--text-secondary)]">
                            {new Date(item.created_at).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        {item.message && (
                          <p className="mt-1 font-serif text-sm italic text-[var(--text-secondary)]">
                            “{item.message}”
                          </p>
                        )}
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
