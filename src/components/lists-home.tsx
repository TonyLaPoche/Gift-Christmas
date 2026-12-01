"use client";

import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequireUser } from "@/components/guards";
import { LogoMark } from "@/components/icons";
import { Onboarding } from "@/components/onboarding";
import { Card, LoadingScreen } from "@/components/ui";
import { getFirebase } from "@/lib/firebase";
import { asMembership } from "@/lib/parse";
import { listHref } from "@/lib/paths";
import type { Membership } from "@/lib/types";

const STATUS: Record<Membership["status"], string> = {
  accepted: "Dans la liste",
  pending: "En attente",
  rejected: "Demande refusée",
  removed: "Retiré de la liste",
  left: "Tu as quitté la liste",
};

export function ListsHome() {
  return (
    <RequireUser>
      <ListsBody />
    </RequireUser>
  );
}

function ListsBody() {
  const { user, signOutUser } = useAuth();
  const [lists, setLists] = useState<Membership[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) return;
    const { db } = getFirebase();
    return onSnapshot(
      collection(db, "users", user.uid, "memberships"),
      (snap) => {
        const next = snap.docs.map((item) => asMembership(item.id, item.data()));
        next.sort((a, b) => a.name.localeCompare(b.name, "fr"));
        setLists(next);
        setReady(true);
      },
      () => setReady(true),
    );
  }, [user]);

  if (!ready) return <LoadingScreen label="On cherche tes listes…" />;

  return (
    <div className="flex flex-1 flex-col gap-5 py-4 pb-8">
      <Onboarding />
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <LogoMark className="h-12 w-12" />
          <div>
            <h1 className="font-display text-4xl leading-none">Tes listes</h1>
            <p className="mt-1 text-sm text-cream/70">{user?.email}</p>
          </div>
        </div>
        <button type="button" className="btn-text" onClick={() => void signOutUser()}>
          Sortir
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/listes/nouvelle" className="btn btn-primary">
          Créer
        </Link>
        <Link href="/listes/rejoindre" className="btn btn-ghost">
          Rejoindre
        </Link>
      </div>

      {lists.length === 0 ? (
        <Card>
          <h2 className="font-display text-2xl">Aucune liste pour l’instant</h2>
          <p className="mt-2 text-cream/75">
            Crée la tienne, ou rejoins celle d’un proche avec le code qu’il te donne.
          </p>
        </Card>
      ) : (
        <ul className="grid gap-3">
          {lists.map((list) => (
            <li key={list.id}>
              {list.status === "removed" || list.status === "left" ? (
                <div className="glass block rounded-3xl p-4">
                  <span className="font-display text-2xl">{list.name}</span>
                  <span className="mt-1 block text-sm text-cream/70">{STATUS[list.status]}</span>
                </div>
              ) : (
                <Link href={listHref(list.id)} className="glass block rounded-3xl p-4">
                  <span className="font-display text-2xl">{list.name}</span>
                  <span className="mt-1 block text-sm text-cream/70">
                    {list.role === "owner" ? "Organisateur" : "Invité"} · {STATUS[list.status]}
                  </span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
