/**
 * Camada de componentes do [DS-íons] Core WEB.
 * Conforme `@make-kits/ds-ions-core-web/guidelines/components.md`
 * ("_No components were extracted from this library._"), este módulo implementa
 * as moléculas especificadas no guia do DS íons (Button large, Tag, Chips Suggestion,
 * Tab, Accordion variante FAQ, Dialog e controles de formulário) consumindo
 * exclusivamente os tokens CSS de `@make-kits/ds-ions-core-web/style.css`.
 */
import React, { createElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SVG_SYMBOLS } from "@/data/svgSprites";

const SVM: Record<string, string> = {
  clip: "clip",
  copy: "copy",
  trash: "trash",
  heart: "heart",
  down: "chevron-down",
  phone: "mobile",
  eye: "eye",
  plusc: "plusc",
  moon: "moon",
  invert: "droplet",
  gray: "droplet",
  up: "up",
};

export function IonsSpriteDefs() {
  return (
    <svg className="sr" aria-hidden="true">
      <defs>
        <linearGradient id="lg-o" x1="4.99" y1="8.08" x2="22.33" y2="8.08" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--s600)" />
          <stop offset="0.5" stopColor="var(--t500)" />
          <stop offset="1" stopColor="var(--p500)" />
        </linearGradient>
        <linearGradient id="spk-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--s500)" />
          <stop offset="0.55" stopColor="var(--t500)" />
          <stop offset="1" stopColor="var(--p500)" />
        </linearGradient>
      </defs>
      {Object.entries(SVG_SYMBOLS).map(([id, def]) => (
        <symbol
          key={id}
          id={id === "logo" ? "logo" : `i-${id.replace(/^i-/, "")}`}
          viewBox={def.viewBox}
          dangerouslySetInnerHTML={{ __html: def.inner }}
        />
      ))}
    </svg>
  );
}

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg className={`ic${className ? ` ${className}` : ""}`} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}

export function SvIcon({ name }: { name: string }) {
  const resolved = SVM[name] || name;
  return <Icon name={resolved} className="sv" />;
}

export function SparkIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`spk${className ? ` ${className}` : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 2.5l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8z" />
      <path d="M18.5 12.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" />
      <path d="M18 2l.6 1.6 1.6.6-1.6.6L18 6.4l-.6-1.6-1.6-.6 1.6-.6z" />
    </svg>
  );
}

export function IonicaLogo({ className = "", decorative = false }: { className?: string; decorative?: boolean }) {
  if (decorative) {
    return (
      <svg className={className} viewBox="0 0 66 16" aria-hidden="true">
        <use href="#logo" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 66 16" role="img" aria-label="iônica">
      <use href="#logo" />
    </svg>
  );
}

export interface HeadingProps {
  level: 1 | 2 | 3 | 4;
  scale?: "h1" | "h2" | "h3" | "ftr" | "proof" | "modal";
  id?: string;
  className?: string;
  title?: string;
  children: React.ReactNode;
}

export function Heading({ level, scale, id, className = "", title, children }: HeadingProps) {
  const tag = `h${level}`;
  const baseClass =
    scale === "ftr"
      ? "ftr-heading"
      : scale === "proof"
        ? "proof-t"
        : scale === "modal"
          ? "modal-title"
          : scale || `h${level}`;
  return createElement(tag, { id, title, className: `${baseClass}${className ? ` ${className}` : ""}` }, children);
}

export interface ButtonProps {
  variant?: "primary" | "secondary" | "tertiary";
  type?: "button" | "submit";
  icon?: string;
  iconEnd?: boolean;
  busy?: boolean;
  disabled?: boolean;
  tabIndex?: number;
  buttonRef?: React.Ref<HTMLButtonElement>;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  type = "button",
  icon,
  iconEnd = false,
  busy = false,
  disabled = false,
  tabIndex,
  buttonRef,
  className = "",
  onClick,
  children,
}: ButtonProps) {
  const vClass = variant === "secondary" ? "out" : variant === "tertiary" ? "ter" : "pri";
  const content = icon ? (
    iconEnd ? (
      <>
        {children}
        <Icon name={icon} />
      </>
    ) : (
      <>
        <Icon name={icon} />
        {children}
      </>
    )
  ) : (
    children
  );
  return createElement(
    "button",
    {
      ref: buttonRef,
      type,
      tabIndex,
      className: `btn ${vClass}${className ? ` ${className}` : ""}`,
      "aria-busy": busy ? "true" : undefined,
      disabled,
      onClick,
    },
    content,
  );
}

export interface InteractiveTriggerProps {
  type?: "button" | "submit";
  className?: string;
  role?: string;
  id?: string;
  title?: string;
  tabIndex?: number;
  disabled?: boolean;
  busy?: boolean;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  ariaSelected?: boolean;
  ariaPressed?: boolean;
  ariaControls?: string;
  buttonRef?: React.Ref<HTMLButtonElement>;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}

export function InteractiveTrigger({
  type = "button",
  className = "",
  role,
  id,
  title,
  tabIndex,
  disabled,
  busy,
  ariaLabel,
  ariaExpanded,
  ariaSelected,
  ariaPressed,
  ariaControls,
  buttonRef,
  onClick,
  onKeyDown,
  children,
}: InteractiveTriggerProps) {
  return createElement(
    "button",
    {
      ref: buttonRef,
      type,
      id,
      title,
      role,
      tabIndex,
      disabled,
      className,
      "aria-label": ariaLabel,
      "aria-expanded": ariaExpanded !== undefined ? String(ariaExpanded) : undefined,
      "aria-selected": ariaSelected !== undefined ? String(ariaSelected) : undefined,
      "aria-pressed": ariaPressed !== undefined ? String(ariaPressed) : undefined,
      "aria-controls": ariaControls,
      "aria-busy": busy ? "true" : undefined,
      onClick,
      onKeyDown,
    },
    children,
  );
}

export interface LinkActionProps {
  href: string;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  children: React.ReactNode;
}

export function LinkAction({
  href,
  external = false,
  className = "",
  ariaLabel,
  onClick,
  children,
}: LinkActionProps) {
  return createElement(
    "a",
    {
      href,
      target: external ? "_blank" : undefined,
      rel: external ? "noopener noreferrer" : undefined,
      className,
      "aria-label": ariaLabel,
      onClick,
    },
    children,
  );
}

export function Tag({
  tone = "default",
  className = "",
  children,
}: {
  tone?: "default" | "neutral";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={`tag${tone === "neutral" ? " nt" : ""}${className ? ` ${className}` : ""}`}>
      {children}
    </span>
  );
}

export function SuggestionChip({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <LinkAction href={href} className="chip" onClick={onClick}>
      {children}
    </LinkAction>
  );
}

/**
 * Desliza o indicador (::after) da aba anterior até a nova. Só mede e anima quando
 * a aba muda, então não custa nada no carregamento nem precisa ouvir resize.
 */
function slideIndicator(from: HTMLElement, to: HTMLElement) {
  if (!to.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  to.animate(
    [
      { translate: `${from.offsetLeft - to.offsetLeft}px 0`, width: `${from.offsetWidth}px` },
      { translate: "0 0", width: `${to.offsetWidth}px` },
    ],
    { duration: 250, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::after" },
  );
}

/** Direção da última troca de aba: 1 avança, -1 volta, 0 ainda não trocou. */
export function useTabDirection(index: number) {
  const last = useRef({ index, dir: 0 });
  if (last.current.index !== index) {
    last.current = { index, dir: index > last.current.index ? 1 : -1 };
  }
  return last.current.dir;
}

export function UnderlineTabs({
  idPrefix,
  ariaLabel,
  items,
  activeIndex,
  onSelect,
}: {
  idPrefix: string;
  ariaLabel: string;
  items: string[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevIndex = useRef(activeIndex);

  useLayoutEffect(() => {
    const from = btnRefs.current[prevIndex.current];
    const to = btnRefs.current[activeIndex];
    if (prevIndex.current !== activeIndex && from && to) slideIndicator(from, to);
    prevIndex.current = activeIndex;
  }, [activeIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const n = items.length;
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? n - 1
          : (index + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : n - 1)) % n;
    onSelect(next);
    btnRefs.current[next]?.focus();
  };

  useEffect(() => {
    const activeEl = btnRefs.current[activeIndex];
    const listEl = listRef.current;
    if (activeEl && listEl) {
      listEl.scrollTo({
        left: Math.max(0, activeEl.offsetLeft - 24),
        behavior: "smooth",
      });
    }
  }, [activeIndex]);

  return (
    <div ref={listRef} className="utabs" role="tablist" aria-label={ariaLabel}>
      {items.map((label, i) => (
        <InteractiveTrigger
          key={label}
          buttonRef={(el) => {
            btnRefs.current[i] = el;
          }}
          role="tab"
          id={`${idPrefix}-t${i}`}
          ariaSelected={i === activeIndex}
          ariaControls={`${idPrefix}-p`}
          tabIndex={i === activeIndex ? 0 : -1}
          className="utabs-btn"
          onClick={() => onSelect(i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
        >
          {label}
        </InteractiveTrigger>
      ))}
    </div>
  );
}

export function FaqAccordionItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={`acc${open ? " open" : ""}`}>
      <InteractiveTrigger
        className="acc-trigger"
        ariaExpanded={open}
        onClick={onToggle}
      >
        <span>{question}</span>
        <span className="acc-ic" aria-hidden="true">
          <Icon name="plus" />
        </span>
      </InteractiveTrigger>
      <div className="acc-panel">
        <div>
          <p>{answer}</p>
        </div>
      </div>
    </div>
  );
}

export interface TextFieldProps {
  id: string;
  label: string;
  type?: string;
  inputMode?: "text" | "tel" | "email";
  autoComplete?: string;
  placeholder?: string;
  value: string;
  error?: string;
  shaking?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export function TextField({
  id,
  label,
  type = "text",
  inputMode,
  autoComplete = "off",
  placeholder = "",
  value,
  error,
  shaking = false,
  inputRef,
  onChange,
  onBlur,
}: TextFieldProps) {
  return (
    <div className={`field${error ? " bad" : ""}${shaking ? " shake" : ""}`}>
      <label htmlFor={id}>{label} *</label>
      {createElement("input", {
        ref: inputRef,
        id,
        name: id,
        type,
        inputMode,
        autoComplete,
        placeholder,
        value,
        required: true,
        className: "field-control",
        "aria-invalid": error ? "true" : "false",
        "aria-describedby": `${id}-m`,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
        onBlur,
      })}
      <span className="msg" id={`${id}-m`} aria-live="polite">
        {error || ""}
      </span>
    </div>
  );
}

export interface SelectFieldProps {
  id: string;
  label: string;
  options: string[];
  value: string;
  error?: string;
  shaking?: boolean;
  selectRef?: React.Ref<HTMLSelectElement>;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export function SelectField({
  id,
  label,
  options,
  value,
  error,
  shaking = false,
  selectRef,
  onChange,
  onBlur,
}: SelectFieldProps) {
  return (
    <div className={`field${error ? " bad" : ""}${shaking ? " shake" : ""}`}>
      <label htmlFor={id}>{label} *</label>
      {createElement(
        "select",
        {
          ref: selectRef,
          id,
          name: id,
          value,
          required: true,
          className: "field-control",
          "aria-invalid": error ? "true" : "false",
          "aria-describedby": `${id}-m`,
          onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
          onBlur,
        },
        [
          createElement("option", { key: "__empty", value: "" }, "Selecione"),
          ...options.map((opt) => createElement("option", { key: opt, value: opt }, opt)),
        ],
      )}
      <span className="msg" id={`${id}-m`} aria-live="polite">
        {error || ""}
      </span>
    </div>
  );
}

export function CheckboxField({
  id,
  checked,
  hasError,
  inputRef,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  hasError?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className={`check-row${hasError ? " bad" : ""}`} htmlFor={id}>
      {createElement("input", {
        ref: inputRef,
        type: "checkbox",
        id,
        name: id,
        checked,
        required: true,
        className: "check-input",
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.checked),
      })}
      <span>{children}</span>
    </label>
  );
}

/**
 * Mantém o último valor montado por `ms` depois que ele vira null/false,
 * para a saída animar antes de desmontar. Retorna [valor exibido, saindo?].
 */
export function useExitPresence<T>(value: T | null | false | undefined, ms = 150) {
  const [shown, setShown] = useState<T | null>(value || null);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (value) {
      setShown(value);
      setClosing(false);
      return;
    }
    setClosing(true);
    const t = window.setTimeout(() => {
      setShown(null);
      setClosing(false);
    }, ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return [value || shown, closing && !value] as const;
}

export function ModalShell({
  open,
  closing = false,
  title,
  onClose,
  children,
}: {
  open: boolean;
  closing?: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`modal-backdrop${closing ? " closing" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
        <div className="mhead">
          <Heading level={2} scale="modal" id="dlg-t">
            {title}
          </Heading>
          <InteractiveTrigger className="x" ariaLabel="Fechar" onClick={onClose}>
            <Icon name="xmark" />
          </InteractiveTrigger>
        </div>
        <div className="mbody">{children}</div>
      </div>
    </div>
  );
}

/** `light`: selo branco com texto preto, para fundos escuros como o do rodapé. */
export function StoreBadges({ light = false }: { light?: boolean }) {
  const badge = `store${light ? " light" : ""}`;
  return (
    <div className="btns">
      <LinkAction
        className={badge}
        href="https://apps.apple.com/br/app/i%C3%B4nica/id1672040386"
        external
      >
        <Icon name="apple" />
        <span>
          <small>Baixar na</small>
          App Store
        </span>
      </LinkAction>
      <LinkAction
        className={badge}
        href="https://play.google.com/store/apps/details?id=br.com.ionicaftd"
        external
      >
        <Icon name="gplay" />
        <span>
          <small>Disponível no</small>
          Google Play
        </span>
      </LinkAction>
    </div>
  );
}

export default IonsSpriteDefs;
