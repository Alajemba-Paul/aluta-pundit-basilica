import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pin-card fixed bottom-20 left-1/2 z-[75] flex -translate-x-1/2 items-center gap-2 border-[rgba(212,175,55,0.35)] px-3.5 py-2 text-xs font-medium text-[#F4F1EC]"
    >
      <Check className="h-3.5 w-3.5 text-[#D4AF37]" strokeWidth={2} />
      <span>{message}</span>
    </div>
  );
}
