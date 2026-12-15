import { flushSync } from "react-dom";

/** Troca dois itens de lugar animando a lista (cada linha tem o próprio view-transition-name). */
export function moveItem<T>(list: T[], i: number, d: -1 | 1, commit: (next: T[]) => void) {
  const j = i + d;
  if (j < 0 || j >= list.length) return;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !document.startViewTransition) {
    commit(next);
    return;
  }
  document.startViewTransition(() => flushSync(() => commit(next)));
}

export const vtName = (prefix: string, id: string) => ({
  viewTransitionName: `bo-${prefix}-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`,
});

export function Switch({
  id,
  checked,
  onChange,
  label,
  hint,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <div className="bo-switch-row">
      <div>
        <label htmlFor={id} className="bo-label">
          {label}
        </label>
        {hint && <p className="bo-hint">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={`bo-switch${checked ? " on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  children,
  counter,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  counter?: string;
}) {
  return (
    <div className="bo-field">
      <div className="bo-field-top">
        <label htmlFor={id} className="bo-label">
          {label}
        </label>
        {counter && <span className="bo-count">{counter}</span>}
      </div>
      {children}
      {error ? (
        <p className="bo-error" id={`${id}-err`}>
          {error}
        </p>
      ) : (
        hint && <p className="bo-hint">{hint}</p>
      )}
    </div>
  );
}
