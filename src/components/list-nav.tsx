"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { useList, useWishes } from "@/hooks/use-list";
import { listHref } from "@/lib/paths";

const ITEMS = [
  { id: "liste", label: "Liste" },
  { id: "profil", label: "Profil" },
  { id: "tirage", label: "Tirage" },
  { id: "aide", label: "Aide" },
] as const;

function normalize(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

function hrefFor(id: (typeof ITEMS)[number]["id"], listId: string) {
  if (id === "aide") return `/help?id=${encodeURIComponent(listId)}`;
  if (id === "liste") return listHref(listId);
  if (id === "profil") return listHref(listId, "profil");
  return listHref(listId, "tirage");
}

export function ListNav({ listId }: { listId: string }) {
  const path = normalize(usePathname());
  const { user } = useAuth();
  const { accepted, me } = useList(listId);
  const { wishes, loaded } = useWishes(listId, user?.uid ?? null, accepted);
  const profileIncomplete =
    accepted && loaded && !!me && (me.firstName.trim().length < 2 || wishes.length === 0);

  return (
    <nav className="dock" aria-label="Sections de la liste">
      <div className="dock-inner">
        {ITEMS.map((item) => {
          const href = hrefFor(item.id, listId);
          const current =
            item.id === "liste"
              ? path === "/liste" || path === "/liste/demandes"
              : item.id === "profil"
                ? path === "/liste/profil"
                : item.id === "aide"
                  ? path === "/help"
                  : path === "/liste/tirage";
          const nudge = item.id === "profil" && profileIncomplete;
          return (
            <Link key={item.id} href={href} aria-current={current ? "page" : undefined} className={nudge ? "nudge" : undefined}>
              {item.id === "aide" ? (
                <span className="help-mark" aria-hidden>
                  ?
                </span>
              ) : (
                <span aria-hidden>{item.id === "liste" ? "✦" : item.id === "profil" ? "☃" : "🎁"}</span>
              )}
              {item.label}
              {nudge && path !== "/liste/profil" ? (
                <span className="profile-tip" role="status">
                  Renseigne ton profil et ajoute au moins un souhait.
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
