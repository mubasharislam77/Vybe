'use client';

import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';

/* ---------- icons (inline, stroke = currentColor) ---------- */

const ICON = {
  user: 'M20 21a8 8 0 1 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm4 17h2',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.1 6.1C3.6 7.9 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.9-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 8v5m0 3.5v.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
} as const;

export type IconName = keyof typeof ICON;

export function Icon({ name, className = 'h-[18px] w-[18px]' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={ICON[name]} />
    </svg>
  );
}

/* ---------- field shell ---------- */

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label: string;
  icon: IconName;
  error?: string | null;
  hint?: ReactNode;
  valid?: boolean;
  /** Content shown right of the label (e.g. "Forgot password?"). */
  labelAside?: ReactNode;
  /** Fixed text inside the field before the value, e.g. "+92". */
  prefix?: string;
  trailing?: ReactNode;
}

export function AuthField({ label, icon, error, hint, valid, labelAside, prefix, trailing, className = '', ...input }: FieldProps) {
  const id = useId();
  const msgId = `${id}-msg`;
  const tone = error
    ? 'border-burgundy ring-4 ring-burgundy/10'
    : 'border-ink/15 hover:border-ink/35 focus-within:border-ink focus-within:ring-4 focus-within:ring-lime/50';

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {labelAside}
      </div>
      <div className={`group flex h-12 items-center gap-2.5 rounded-lg border bg-white px-3.5 transition-[border-color,box-shadow] duration-150 ${tone}`}>
        <span className={`shrink-0 transition-colors ${error ? 'text-burgundy' : 'text-ink-400 group-focus-within:text-ink'}`}>
          <Icon name={icon} />
        </span>
        {prefix && (
          <span className="shrink-0 border-r border-ink/10 pr-2.5 text-[15px] font-medium text-ink">{prefix}</span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? msgId : undefined}
          className={`h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-ink-400/80 focus:outline-none ${className}`}
          {...input}
        />
        {valid && !error && (
          <span className="shrink-0 rounded-full bg-lime p-0.5 text-ink" aria-hidden="true">
            <Icon name="check" className="h-3.5 w-3.5" />
          </span>
        )}
        {trailing}
      </div>
      {error ? (
        <p id={msgId} className="flex items-center gap-1.5 text-xs text-burgundy">
          <Icon name="alert" className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={msgId} className="text-xs text-ink-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- password with show/hide + caps-lock hint ---------- */

export function PasswordField(props: Omit<FieldProps, 'icon' | 'type' | 'trailing'>) {
  const [visible, setVisible] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const capsHint = capsOn ? <span className="font-medium text-burgundy">Caps Lock is on</span> : props.hint;

  return (
    <AuthField
      {...props}
      icon="lock"
      type={visible ? 'text' : 'password'}
      hint={capsHint}
      onKeyUp={(e) => setCapsOn(e.getModifierState('CapsLock'))}
      onBlur={(e) => {
        setCapsOn(false);
        props.onBlur?.(e);
      }}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="-mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-ink-400 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} />
        </button>
      }
    />
  );
}

/* ---------- live password rules ---------- */

export const PASSWORD_RULES = [
  { label: '8+ characters', test: (v: string) => v.length >= 8 },
  { label: 'A letter', test: (v: string) => /[A-Za-z]/.test(v) },
  { label: 'A number', test: (v: string) => /[0-9]/.test(v) },
];

export function PasswordRules({ value }: { value: string }) {
  const passed = PASSWORD_RULES.filter((r) => r.test(value)).length;
  const bar = ['bg-ink/10', 'bg-burgundy', 'bg-lime-dark', 'bg-lime'][passed];
  return (
    <div className="-mt-1" aria-live="polite">
      <div className="mb-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
        {PASSWORD_RULES.map((r, i) => (
          <span key={r.label} className={`h-1 rounded-full transition-colors duration-300 ${i < passed ? bar : 'bg-ink/10'}`} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(value);
          return (
            <li key={r.label} className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? 'text-ink' : 'text-ink-400'}`}>
              <span className={`flex h-3.5 w-3.5 items-center justify-center rounded-full transition-colors ${ok ? 'bg-lime text-ink' : 'border border-ink/20'}`}>
                {ok && <Icon name="check" className="h-2.5 w-2.5" />}
              </span>
              {r.label}
              <span className="sr-only">{ok ? '(done)' : '(needed)'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- submit + alert ---------- */

export function SubmitButton({ pending, children, pendingLabel }: { pending: boolean; children: ReactNode; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group relative mt-1 flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-ink font-display text-xs uppercase tracking-widest2 text-ivory transition-colors hover:bg-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:bg-ink/80"
    >
      {pending ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory/30 border-t-ivory" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        <>
          {children}
          <Icon name="arrow" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </>
      )}
    </button>
  );
}

export function AuthAlert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex animate-shake items-start gap-2.5 rounded-lg border border-burgundy/25 bg-burgundy/[0.06] px-3.5 py-3 text-sm text-burgundy motion-reduce:animate-none">
      <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

/* ---------- phone helpers ---------- */

/** Keep the 10 national digits (3XXXXXXXXX), whatever the user typed or pasted. */
export function nationalDigits(raw: string): string {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('0092')) d = d.slice(4);
  else if (d.startsWith('92') && d.length > 10) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

export function formatNational(d: string): string {
  return d.length > 3 ? `${d.slice(0, 3)} ${d.slice(3)}` : d;
}
