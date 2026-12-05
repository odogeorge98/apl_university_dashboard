import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { Tone } from "../api/types";
import { Icon } from "./Icon";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <section className={cx("card", pad && "card-pad", className)}>{children}</section>;
}

export function CardHeader({ title, sub, icon, tone = "purple", action }: { title: string; sub?: string; icon?: string; tone?: Tone; action?: ReactNode }) {
  return (
    <div className="card-head">
      <div className="card-head-l">
        {icon && <span className={cx("ico-chip", `tone-${tone}`)}><Icon name={icon} size={16} /></span>}
        <div>
          <h3 className="card-title">{title}</h3>
          {sub && <p className="card-sub">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Badge({ tone = "grey", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx("badge", `badge-${tone}`)}>{children}</span>;
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "dark" | "ghost" | "soft" | "amber" | "outline";
  busy?: boolean;
}
export function Button({ variant = "outline", busy, children, className, disabled, ...rest }: BtnProps) {
  return (
    <button {...rest} disabled={disabled || busy} className={cx("btn", `btn-${variant}`, className)}>
      {busy && <span className="spinner" />}
      {children}
    </button>
  );
}

export function Banner({ tone = "amber", title, children, icon = "alert" }: { tone?: "amber" | "purple"; title?: string; children: ReactNode; icon?: string }) {
  return (
    <div className={cx("banner", `banner-${tone}`)} role="note">
      <span className="banner-ico"><Icon name={icon} size={16} /></span>
      <div>
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={cx("tab", value === t.id && "active")} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Skeleton({ h = 120, className }: { h?: number; className?: string }) {
  return <div className={cx("skeleton", className)} style={{ height: h }} />;
}

export function PageLoading() {
  return (
    <div className="page-pad" aria-busy="true" aria-label="Loading">
      <div className="grid-4"><Skeleton h={130} /><Skeleton h={130} /><Skeleton h={130} /><Skeleton h={130} /></div>
      <Skeleton h={260} className="mt" />
      <Skeleton h={220} className="mt" />
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="page-pad">
      <Card className="error-card">
        <Icon name="alert" size={22} />
        <h3>We couldn't load this page</h3>
        <p>{message}</p>
        {onRetry && <Button variant="primary" onClick={onRetry}>Try again</Button>}
      </Card>
    </div>
  );
}

export function Modal({ open, title, sub, onClose, children, footer }: { open: boolean; title: string; sub?: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {sub && <p>{sub}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={16} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ---- Toasts ---- */
interface ToastItem { id: number; text: string; tone: "ok" | "err" }
let push: (t: Omit<ToastItem, "id">) => void = () => {};
export const toast = {
  success: (text: string) => push({ text, tone: "ok" }),
  error: (text: string) => push({ text, tone: "err" }),
};
export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    push = (t) => {
      const id = Date.now() + Math.random();
      setItems((s) => [...s, { ...t, id }]);
      setTimeout(() => setItems((s) => s.filter((i) => i.id !== id)), 4200);
    };
    return () => { push = () => {}; };
  }, []);
  return (
    <div className="toaster" aria-live="polite">
      {items.map((i) => <div key={i.id} className={cx("toast", i.tone === "err" && "toast-err")}>{i.text}</div>)}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export const fmt = (n: number) => n.toLocaleString("en-NG");

/** Client-side CSV download so exports work before the API provides files. */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
