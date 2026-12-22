import { Check } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';

export function Toast() {
  const toastMessage = useMuseumStore((s) => s.toastMessage);
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="museum-panel fixed bottom-24 left-1/2 z-[75] flex -translate-x-1/2 items-center gap-2 px-4 py-2 text-xs font-medium text-[#F4F1EC]"
    >
      <Check className="h-4 w-4 text-[#F4F1EC]" strokeWidth={1.75} />
      <span>{toastMessage}</span>
    </div>
  );
}
