import { useEffect } from 'react';
import { Loader2, AlertTriangle, X, RotateCw } from 'lucide-react';

export function Logo({ compact = false, light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill={light ? '#ffffff' : '#1F4D3A'} />
        <path d="M10 22c0-7 5-12 13-12-1 8-6 12-13 12z" fill={light ? '#1F4D3A' : '#CFE0D1'} />
        <path d="M10 22l7-7" stroke={light ? '#ffffff' : '#1F4D3A'} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className={`text-[17px] font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
          Nutri<span className={light ? 'text-sage-200' : 'text-forest-600'}>Well</span>
        </span>
      )}
    </div>
  );
}

export function Spinner({ className = 'size-4' }) {
  return <Loader2 className={`${className} animate-spin`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-24 text-muted" role="status">
      <Spinner /> <span>{label}</span>
    </div>
  );
}

/** Grey placeholder blocks shown while a card's data loads. */
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded bg-sage-100 ${className}`} />;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card flex flex-col items-center text-center px-6 py-10">
      <div className="size-10 rounded-full bg-clay-50 flex items-center justify-center mb-3">
        <AlertTriangle className="size-5 text-clay-600" />
      </div>
      <p className="font-medium">Something went wrong</p>
      <p className="text-muted text-sm mt-1 max-w-sm">{message}</p>
      {onRetry && (
        <button className="btn-secondary mt-4" onClick={onRetry}>
          <RotateCw className="size-4" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center text-center px-6 py-10">
      {Icon && (
        <div className="size-11 rounded-full bg-sage-100 flex items-center justify-center mb-3">
          <Icon className="size-5 text-forest-700" />
        </div>
      )}
      <p className="font-medium">{title}</p>
      {description && <p className="text-muted text-sm mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-muted mt-0.5">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, action, children, className = '', bodyClass = 'p-5' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-0">
          <div>
            {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
            {description && <p className="text-[13px] text-muted mt-0.5">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

/** Horizontal progress bar. Turns clay-coloured when the value overshoots and `overIsBad`. */
export function ProgressBar({ value, max, overIsBad = false, label }) {
  const ratio = max ? value / max : 0;
  const width = Math.min(100, Math.round(ratio * 100));
  const over = ratio > 1 && overIsBad;
  return (
    <div
      className="h-2 rounded-full bg-sage-100 overflow-hidden"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemax={max}
      aria-label={label}
    >
      <div className={`h-full rounded-full ${over ? 'bg-clay-600' : 'bg-forest-600'}`} style={{ width: `${width}%` }} />
    </div>
  );
}

export function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-[12px] text-clay-600 mt-1">{error}</p>
      ) : (
        hint && <p className="text-[12px] text-subtle mt-1">{hint}</p>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, footer, size = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative card w-full ${size} max-h-[90vh] flex flex-col rounded-b-none sm:rounded-lg`}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-line">
          <div>
            <h2 className="text-[16px] font-semibold">{title}</h2>
            {description && <p className="text-[13px] text-muted mt-0.5">{description}</p>}
          </div>
          <button onClick={onClose} className="btn-ghost h-8 px-2 -mr-2" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="px-5 py-3 border-t border-line flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export function SampleDataNote({ children = 'Prices are illustrative sample data, not live store prices.' }) {
  return (
    <span className="badge bg-amber-600/10 text-[#8a5a17] normal-case tracking-normal text-[12px] font-medium">
      Sample data · {children}
    </span>
  );
}
