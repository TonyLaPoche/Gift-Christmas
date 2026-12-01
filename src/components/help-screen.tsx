"use client";

import Link from "next/link";
import { GiftBox, TreeArt } from "@/components/icons";
import { InstallGuide } from "@/components/install-guide";
import { ListNav } from "@/components/list-nav";
import { useListId } from "@/hooks/use-list";

const PATH = [
  { mark: "✦", title: "La liste", line: "Un code. L’orga accepte." },
  { mark: "☃", title: "Ton sapin", line: "Prénom + un souhait." },
  { mark: "🎁", title: "Le tirage", line: "Un nom. Jamais le tien." },
  { mark: "★", title: "Le cadeau", line: "Tu demandes les souhaits." },
];

const YOU = [
  { mark: "☃", label: "Profil et souhaits" },
  { mark: "🎁", label: "Tu tires un nom" },
  { mark: "↩", label: "Tu peux quitter" },
];

const ORGA = [
  { mark: "€", label: "Le budget" },
  { mark: "✎", label: "Le message" },
  { mark: "☺", label: "Hors tirage" },
  { mark: "✕", label: "Ferme la liste" },
];

export function HelpScreen() {
  const listId = useListId();

  return (
    <div className="grid gap-5 py-4 pb-28">
      <header className="grid justify-items-center gap-1 text-center">
        <div className="help-hero" aria-hidden>
          <TreeArt className="h-28 w-20" />
          <span className="help-arrow">→</span>
          <GiftBox />
        </div>
        <h1 className="font-display text-4xl">Un cadeau, une personne</h1>
      </header>

      <ol className="help-path">
        {PATH.map((step, index) => (
          <li key={step.title} className="help-step">
            <span className="help-orb" aria-hidden>
              {step.mark}
            </span>
            <div>
              <p className="text-sm font-extrabold text-gold">{index + 1}</p>
              <h2 className="font-display text-2xl leading-none">{step.title}</h2>
              <p className="mt-1 text-sm text-cream/75">{step.line}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="help-roles">
        <section className="glass help-role rounded-3xl p-4">
          <h2 className="font-display text-2xl">Toi</h2>
          <ul className="grid gap-2">
            {YOU.map((item) => (
              <li key={item.label}>
                <span className="help-pip" aria-hidden>
                  {item.mark}
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </section>
        <section className="glass help-role rounded-3xl p-4">
          <h2 className="font-display text-2xl">L’orga</h2>
          <ul className="grid gap-2">
            {ORGA.map((item) => (
              <li key={item.label}>
                <span className="help-pip" aria-hidden>
                  {item.mark}
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <InstallGuide />

      {listId ? (
        <ListNav listId={listId} />
      ) : (
        <Link href="/listes" className="btn btn-ghost">
          Retour aux listes
        </Link>
      )}
    </div>
  );
}
