"use client";

import { useAuth } from "@/components/auth-provider";
import { RequireUser } from "@/components/guards";
import { ListNav } from "@/components/list-nav";
import { BackLink, Button, Card, LoadingScreen, Notice } from "@/components/ui";
import { useAsyncAction } from "@/hooks/use-async";
import { useList, useListId } from "@/hooks/use-list";
import { acceptRequest, rejectRequest } from "@/lib/actions";
import { listHref } from "@/lib/paths";

export function RequestsPanel() {
  return (
    <RequireUser>
      <RequestsBody />
    </RequireUser>
  );
}

function RequestsBody() {
  const listId = useListId();
  const { user } = useAuth();
  const data = useList(listId);
  const action = useAsyncAction();

  if (!data.ready) return <LoadingScreen />;
  if (!data.list || !user || data.list.ownerId !== user.uid) {
    return (
      <div className="grid gap-4 py-6 pb-28">
        <BackLink href={listHref(listId)}>Retour à la liste</BackLink>
        <Notice>Seul l’organisateur traite les demandes.</Notice>
        <ListNav listId={listId} />
      </div>
    );
  }

  const locked = data.list.drawnGiverIds.length > 0 || data.list.closed;
  const mustPause = data.list.drawOpen && !locked;
  const canAccept = !locked && !data.list.drawOpen;

  return (
    <div className="grid gap-4 py-4 pb-28">
      <BackLink href={listHref(listId)}>Retour à la liste</BackLink>
      <h1 className="font-display text-4xl">Demandes</h1>
      {data.list.closed ? <Notice>La liste est fermée. Rouvre-la pour accepter ou refuser une demande.</Notice> : null}
      {locked && !data.list.closed ? <Notice>Le tirage a commencé. On ne peut plus ajouter de monde.</Notice> : null}
      {mustPause ? <Notice>Ferme le tirage pour accepter une nouvelle personne.</Notice> : null}
      {data.requests.length === 0 ? (
        <Card>
          <p>Aucune demande en attente. Partage le code pour inviter du monde.</p>
        </Card>
      ) : (
        <ul className="grid gap-3">
          {data.requests.map((request) => (
            <li key={request.id}>
              <Card className="grid gap-3">
                <div>
                  <p className="text-sm text-cream/65">Veut rejoindre la liste</p>
                  <p className="font-extrabold break-all">{request.email}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    pending={action.pending}
                    disabled={!canAccept}
                    onClick={() => action.run(() => acceptRequest(listId, request.id))}
                  >
                    Accepter
                  </Button>
                  <Button
                    variant="ghost"
                    pending={action.pending}
                    disabled={data.list?.closed === true}
                    onClick={() => action.run(() => rejectRequest(listId, request.id))}
                  >
                    Refuser
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {action.error ? <Notice tone="error">{action.error}</Notice> : null}
      <ListNav listId={listId} />
    </div>
  );
}
