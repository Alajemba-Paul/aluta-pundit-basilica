import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import type { GuestbookEntry } from '../data/museumData';
import { useMuseumStore } from '../store/useMuseumStore';

export function GuestbookModal() {
  const open = useMuseumStore((s) => s.guestbookOpen);
  const setOpen = useMuseumStore((s) => s.setGuestbookOpen);
  const entries = useMuseumStore((s) => s.guestbookEntries);
  const mode = useMuseumStore((s) => s.guestbookMode);
  const prependEntry = useMuseumStore((s) => s.prependGuestbookEntry);
  const showToast = useMuseumStore((s) => s.showToast);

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

  if (!open) return null;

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
        prependEntry(data.entry, 'live');
        setName('');
        setMessage('');
        setSuccessMsg('Signed.');
        showToast('Signature added');
        return;
      }

      if (res.status === 404 || res.status === 503) {
        throw new Error('UNBOUND_D1');
      }

      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(errData.error ?? 'Could not save signature.');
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
      localStorage.setItem('ptp_guestbook_signed_local', '1');
      prependEntry(localEntry, 'local-preview');
      setName('');
      setMessage('');
      setSuccessMsg('Saved locally (D1 not yet bound).');
      showToast('Saved locally');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        className="fixed inset-0 z-50 bg-black/60"
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Guestbook"
        className="drawer-enter museum-panel safe-bottom fixed bottom-0 left-0 right-0 z-[60] flex max-h-[84dvh] flex-col rounded-b-none rounded-t-[10px] md:bottom-auto md:left-1/2 md:top-[12dvh] md:w-[460px] md:-translate-x-1/2 md:rounded-[10px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[rgba(244,241,236,0.1)] px-5 pb-3 pt-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4F1EC]">
              Guestbook
            </h2>
            <p className="mt-0.5 text-xs text-[#A49B8E]">
              One signature per IP (SHA-256 hash)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close guestbook"
            className="ctrl-press ctrl-hover flex h-8 w-8 items-center justify-center rounded-[10px] border border-[rgba(244,241,236,0.12)] text-[#F4F1EC]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="sheet-scroll flex-1 space-y-5 px-5 py-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="guest-name" className="mb-1 block text-xs text-[#A49B8E]">
                Name
              </label>
              <input
                id="guest-name"
                type="text"
                required
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-[10px] border border-[rgba(244,241,236,0.14)] bg-[#0A0B0E] px-3 py-2 text-sm text-[#F4F1EC] placeholder:text-[#A49B8E]/60 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-[#A49B8E]">
                <label htmlFor="guest-msg">Message (optional)</label>
                <span className="tabular-nums">{message.length}/140</span>
              </div>
              <textarea
                id="guest-msg"
                rows={2}
                maxLength={140}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Short note"
                className="w-full resize-none rounded-[10px] border border-[rgba(244,241,236,0.14)] bg-[#0A0B0E] px-3 py-2 text-sm text-[#F4F1EC] placeholder:text-[#A49B8E]/60 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p className="flex items-center gap-2 rounded-[10px] border border-[rgba(244,241,236,0.16)] bg-[#1B1815] px-3 py-2 text-xs text-[#F4F1EC]">
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{errorMsg}</span>
              </p>
            )}

            {successMsg && (
              <p className="flex items-center gap-2 rounded-[10px] border border-[rgba(244,241,236,0.16)] bg-[#1B1815] px-3 py-2 text-xs text-[#F4F1EC]">
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{successMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="ctrl-press btn-primary-hover w-full rounded-[10px] bg-[#D4AF37] py-2.5 text-sm font-semibold text-[#0A0B0E] disabled:opacity-60"
            >
              {submitting ? 'Signing…' : 'Sign the wall'}
            </button>
          </form>

          <div className="border-t border-[rgba(244,241,236,0.1)] pt-4">
            <div className="mb-3 flex items-center justify-between text-xs text-[#A49B8E]">
              <span>Signatures ({entries.length})</span>
              {mode === 'local-preview' && <span>Local preview</span>}
            </div>
            <ul className="space-y-2">
              {entries.map((item) => (
                <li
                  key={item.id}
                  className="rounded-[10px] border border-[rgba(244,241,236,0.1)] bg-[#0A0B0E] px-3.5 py-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#F4F1EC]">{item.name}</span>
                    <span className="tabular-nums text-[11px] text-[#A49B8E]">
                      {new Date(item.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  {item.message && (
                    <p className="mt-1 text-xs leading-relaxed text-[#A49B8E]">
                      {item.message}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
