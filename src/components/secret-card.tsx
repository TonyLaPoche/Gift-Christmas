"use client";

import Link from "next/link";
import { requestWishes } from "@/lib/actions";
import { listHref } from "@/lib/paths";
import { displayName } from "@/lib/format";
import type { Member, WishAccess } from "@/lib/types";
import { useAsyncAction } from "@/hooks/use-async";
import { useWishes } from "@/hooks/use-list";
import { Avatar, Card, Notice } from "@/components/ui";
import { WishTree } from "@/components/wish-tree";

export function SecretCard({
  listId,
  member,
  access,
  showTree = false,
  showIdentity = true,
}: {
  listId: string;
  member: Member | null;
  access: WishAccess | null;
  showTree?: boolean;
  showIdentity?: boolean;
}) {
  const { wishes, error: wishError } = useWishes(listId, member?.id ?? null, Boolean(showTree && access === "accepted"));
  const { pending, error, run } = useAsyncAction();

  if (!member) {
    return (
      <Card>
        <p>Cette personne n’est plus dans la liste.</p>
      </Card>
    );
  }

  const name = displayName(member);

  return (
    <Card className="grid gap-3">
      {showIdentity ? (
        <div className="flex items-center gap-3">
          <Avatar member={member} ring />
          <div>
            <p className="text-sm font-extrabold text-gold">Tu as tiré</p>
            <h2 className="font-display text-3xl leading-none">{name}</h2>
          </div>
        </div>
      ) : null}

      {access === "accepted" && showTree ? <WishTree wishes={wishes} /> : null}
      {access === "accepted" && !showTree ? (
        <Link href={listHref(listId, "tirage")} className="font-extrabold text-gold">
          Voir son sapin de souhaits
        </Link>
      ) : null}
      {access === "pending" ? <p>Demande envoyée. {name} décide si le sapin s’ouvre.</p> : null}
      {access === "denied" ? <p>{name} préfère garder la surprise pour l’instant.</p> : null}
      {!access || access === "denied" ? (
        <button
          type="button"
          className="btn btn-gold"
          disabled={pending}
          onClick={() => run(() => requestWishes(listId, member.id))}
        >
          {pending ? "Envoi…" : access === "denied" ? "Redemander à voir les souhaits" : "Demander à voir les souhaits"}
        </button>
      ) : null}
      {error ? <Notice tone="error">{error}</Notice> : null}
      {wishError ? <Notice tone="error">{wishError}</Notice> : null}
    </Card>
  );
}
