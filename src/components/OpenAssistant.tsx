'use client';
export function OpenAssistant({ label = 'Ask the Eye Care Assistant', className = 'btn-ghost mt-6' }: { label?: string; className?: string }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('open-assistant'))}>{label}</button>;
}
