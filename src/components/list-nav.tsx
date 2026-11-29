"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { listHref } from "@/lib/paths";

const ITEMS = [
  { id: "liste", label: "Liste" },
  { id: "profil", label: "Profil" },
  { id: "tirage", label: "Tirage" },
] as const;

function normalize(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

export function ListNav({ listId }: { listId: string }) {
  const path = normalize(usePathname());

  return (
    <nav className="dock" aria-label="Sections de la liste">
      <div className="dock-inner">
        {ITEMS.map((item) => {
          const href =
            item.id === "liste" ? listHref(listId) : listHref(listId, item.id === "profil" ? "profil" : "tirage");
          const current =
            item.id === "liste"
              ? path === "/liste" || path === "/liste/demandes"
              : item.id === "profil"
                ? path === "/liste/profil"
                : path === "/liste/tirage";
          return (
            <Link key={item.id} href={href} aria-current={current ? "page" : undefined}>
              <span aria-hidden>{item.id === "liste" ? "✦" : item.id === "profil" ? "☃" : "🎁"}</span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
