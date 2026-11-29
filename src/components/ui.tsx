"use client";

import Link from "next/link";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { Chevron, TreeArt } from "@/components/icons";
import { displayName, initials } from "@/lib/format";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function buttonClass(variant: "primary" | "gold" | "ghost" = "primary") {
  return cn(
    "btn",
    variant === "primary" && "btn-primary",
    variant === "gold" && "btn-gold",
    variant === "ghost" && "btn-ghost",
  );
}

export function Button({
  variant = "primary",
  pending = false,
  children,
  className,
  disabled,
  type = "button",
  ...props
}: {
  variant?: "primary" | "gold" | "ghost";
  pending?: boolean;
  children: ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cn(buttonClass(variant), className)} disabled={pending || disabled} {...props}>
      {pending ? "Un instant…" : children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  children,
}: {
  href: string;
  variant?: "primary" | "gold" | "ghost";
  children: ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(variant)}>
      {children}
    </Link>
  );
}

export function Field({
  label,
  className,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = props.id ?? props.name;
  return (
    <label className="grid gap-1.5 text-sm font-extrabold" htmlFor={id}>
      {label}
      <input id={id} className={cn("field", className)} {...props} />
    </label>
  );
}

export function TextArea({
  label,
  ...props
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = props.id ?? props.name;
  return (
    <label className="grid gap-1.5 text-sm font-extrabold" htmlFor={id}>
      {label}
      <textarea id={id} className="field" {...props} />
    </label>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("glass rounded-3xl p-4", className)}>{children}</section>;
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "error" | "ok";
  children: ReactNode;
}) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={cn("notice", tone === "error" && "notice-error", tone === "ok" && "notice-ok")}>
      {children}
    </p>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1 text-sm font-extrabold text-gold">
      <Chevron />
      {children}
    </Link>
  );
}

export function LoadingScreen({ label = "Les lutins s’activent…" }: { label?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center" role="status">
      <TreeArt className="tree-sway h-28 w-20" />
      <p className="text-cream/80">{label}</p>
    </div>
  );
}

export function SetupScreen() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-4 py-10">
      <p className="text-sm font-extrabold tracking-[0.2em] text-gold uppercase">Presque prêt</p>
      <h1 className="font-display text-4xl leading-tight">Relie Secret Santa Gift à Firebase</h1>
      <Card>
        <ol className="grid list-decimal gap-2 pl-5 text-sm leading-6 text-cream/85">
          <li>Crée un projet Firebase et une application Web.</li>
          <li>Active Authentication, méthode E-mail / mot de passe.</li>
          <li>Crée Firestore et Storage, base <strong>(default)</strong>.</li>
          <li>Copie <code>.env.example</code> vers <code>.env.local</code> et colle la config.</li>
          <li>Déploie les règles : <code>firebase deploy --only firestore:rules,storage</code>.</li>
        </ol>
      </Card>
    </div>
  );
}

export function Avatar({
  member,
  ring = false,
  size = "h-14 w-14",
}: {
  member: { firstName: string; lastName: string; photoURL: string };
  ring?: boolean;
  size?: string;
}) {
  const name = displayName(member);
  return (
    <div
      className={cn("avatar text-lg", size, ring && "ring-2 ring-gold ring-offset-2 ring-offset-pine-deep")}
      style={member.photoURL ? { backgroundImage: `url("${member.photoURL}")` } : undefined}
      role="img"
      aria-label={member.photoURL ? `Photo de ${name}` : undefined}
      aria-hidden={member.photoURL ? undefined : true}
    >
      {member.photoURL ? null : initials(member)}
    </div>
  );
}
