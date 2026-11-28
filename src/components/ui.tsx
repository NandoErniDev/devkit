import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { CheckIcon, CopyIcon, ResetIcon, SearchIcon, StarIcon } from "./Icons";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const field = document.createElement("textarea");
      field.value = value;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(field);
      return copied;
    } catch {
      return false;
    }
  }
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "ghost";
  size?: "md" | "sm";
}

export function Button({ variant = "default", size = "md", className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "btn",
        variant === "primary" && "btn--primary",
        variant === "ghost" && "btn--ghost",
        size === "sm" && "btn--sm",
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({
  label,
  active,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button
      type="button"
      className={cn("icon-btn", active && "is-on", className)}
      title={label}
      aria-label={label}
      aria-pressed={active}
      {...props}
    >
      {children}
    </button>
  );
}

export function Panel({
  title,
  actions,
  children,
  footer,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("panel", className)}>
      {(title !== undefined || actions !== undefined) && (
        <div className="panel__head">
          <span className="panel__title">{title}</span>
          <div className="panel__actions">{actions}</div>
        </div>
      )}
      <div className={cn("panel__body", bodyClassName)}>{children}</div>
      {footer && <div className="panel-note">{footer}</div>}
    </section>
  );
}

export function TextPanel({
  label = "Input",
  value,
  onChange,
  placeholder,
  actions,
  footer,
  mono = true,
  readOnly = false,
  rows = 14,
}: {
  label?: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  actions?: ReactNode;
  footer?: ReactNode;
  mono?: boolean;
  readOnly?: boolean;
  rows?: number;
}) {
  return (
    <section className="panel">
      <div className="panel__head">
        <span className="panel__title">{label}</span>
        <div className="panel__actions">{actions}</div>
      </div>
      <div className="panel__body panel__body--flush">
        <textarea
          className={cn("textarea textarea--flush", mono && "textarea--code")}
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={rows}
          spellCheck={false}
          aria-label={label}
        />
      </div>
      {footer && <div className="panel-note">{footer}</div>}
    </section>
  );
}

export function OutputPanel({
  label = "Output",
  value,
  meta,
  error,
  actions,
  placeholder,
  maxHeight,
}: {
  label?: string;
  value: string;
  meta?: ReactNode;
  error?: string | null;
  actions?: ReactNode;
  placeholder?: string;
  maxHeight?: number;
}) {
  return (
    <section className="panel">
      <div className="panel__head">
        <span className="panel__title">{label}</span>
        <div className="panel__actions">
          {meta !== undefined && <span className="panel__sub">{meta}</span>}
          {actions}
          {!error && <CopyButton value={value} />}
        </div>
      </div>
      <div className="panel__body panel__body--flush">
        <pre
          className={cn("output output--bare", error && "output--error")}
          style={maxHeight ? { maxHeight } : undefined}
          {...(!error ? { "data-primary-output": true } : {})}
          aria-live="polite"
        >
          {error ?? (value || placeholder || "")}
        </pre>
      </div>
    </section>
  );
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const handleCopy = async () => {
    if (!value) return;
    if (await copyText(value)) {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1500);
    }
  };
  return (
    <Button
      size="sm"
      variant="ghost"
      className={cn("copy-btn", copied && "is-copied")}
      onClick={handleCopy}
      disabled={value === ""}
      aria-label={copied ? "Copied" : label}
    >
      {copied ? <CheckIcon className="icon icon--sm" /> : <CopyIcon className="icon icon--sm" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

export function ResetButton({ onClick, children = "Reset" }: { onClick: () => void; children?: ReactNode }) {
  return (
    <Button size="sm" variant="ghost" onClick={onClick}>
      <ResetIcon className="icon icon--sm" />
      {children}
    </Button>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label?: string;
  hint?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("field", className)}>
      {label && (
        <label className="field__label" htmlFor={htmlFor}>
          {label}
          {hint && <span className="field__hint">{hint}</span>}
        </label>
      )}
      {children}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("input", className)} {...props} />;
}

export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  hint,
  className,
  id,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
  label?: string;
  hint?: ReactNode;
  className?: string;
  id?: string;
}) {
  const generated = useId();
  const selectId = id ?? generated;
  const select = (
    <select
      id={selectId}
      className={cn("select", className)}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
  if (!label) return select;
  return (
    <Field label={label} hint={hint} htmlFor={selectId}>
      {select}
    </Field>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="checkbox">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; title?: string }>;
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="button"
          aria-pressed={option.value === value}
          className={cn(option.value === value && "is-on")}
          title={option.title ?? option.label}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Stats({
  items,
  small = false,
}: {
  items: Array<{ label: string; value: ReactNode; hint?: ReactNode }>;
  small?: boolean;
}) {
  return (
    <div className="stats">
      {items.map((item) => (
        <div className="stat" key={item.label}>
          <div className={cn("stat__value", small && "stat__value--sm")}>{item.value}</div>
          <div className="stat__label">{item.label}</div>
          {item.hint && <div className="stat__hint">{item.hint}</div>}
        </div>
      ))}
    </div>
  );
}

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "error" | "success";
  title?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={cn("callout", tone !== "info" && `callout--${tone}`)} role={tone === "error" ? "alert" : undefined}>
      <div>
        {title && <span className="callout__title">{title}</span>}
        {title && children ? " " : null}
        {children}
      </div>
    </div>
  );
}

export function DataTable({
  columns,
  rows,
  wrapperClassName,
}: {
  columns: string[];
  rows: ReactNode[][];
  wrapperClassName?: string;
}) {
  return (
    <div className={cn("table-wrap", wrapperClassName)}>
      <table className="data">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder = "Search…",
  autoFocus,
  className,
  onKeyDown,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
  onKeyDown?: InputHTMLAttributes<HTMLInputElement>["onKeyDown"];
}) {
  return (
    <div className={cn("hero__search", className)} style={{ marginTop: 0 }}>
      <SearchIcon className="icon" />
      <input
        className="input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onKeyDown={onKeyDown}
        aria-label={placeholder}
        spellCheck={false}
      />
    </div>
  );
}

export function SectionHead({
  title,
  count,
  action,
}: {
  title: string;
  count?: number | string;
  action?: ReactNode;
}) {
  return (
    <div className="section__head">
      <h2>{title}</h2>
      {count !== undefined && <span className="count">{count}</span>}
      {action}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <b>{title}</b>
      {children}
    </div>
  );
}

export function FavoriteButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <IconButton label={active ? "Remove from favorites" : "Add to favorites"} active={active} onClick={onToggle}>
      <StarIcon className="icon" filled={active} />
    </IconButton>
  );
}

export function Tag({ children, mono = false }: { children: ReactNode; mono?: boolean }) {
  return <span className={cn("tag", mono && "tag--mono")}>{children}</span>;
}

export function ToolIcon({ category }: { category: string }) {
  const labels: Record<string, string> = {
    text: "Aa",
    encoding: "01",
    data: "{}",
    development: ">_",
    network: "//",
  };
  return <span className="mono faint small">{labels[category] ?? "·"}</span>;
}

export type { ReactNode };
