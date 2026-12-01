"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequireUser } from "@/components/guards";
import { ListNav } from "@/components/list-nav";
import { SecretCard } from "@/components/secret-card";
import { Avatar, BackLink, Button, Card, Field, LoadingScreen, Notice, TextArea } from "@/components/ui";
import { useAsyncAction } from "@/hooks/use-async";
import { useList, useListId } from "@/hooks/use-list";
import { leaveList, renameList, removeMember, respondToWishes, saveAnnouncement, saveBudget, setDrawOpen, setListClosed, setMemberInDraw, setTurn } from "@/lib/actions";
import { listHref, withBase } from "@/lib/paths";
import { participantsOf } from "@/lib/parse";
import { displayName, formatBudget } from "@/lib/format";
import { MAX_ANNOUNCEMENT } from "@/lib/types";

export function ListDashboard() {
  return (
    <RequireUser>
      <ListBody />
    </RequireUser>
  );
}

function ListBody() {
  const listId = useListId();
  const router = useRouter();
  const { user } = useAuth();
  const data = useList(listId);
  const [budgetDraft, setBudgetDraft] = useState("");
  const [budgetSeen, setBudgetSeen] = useState<number | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [nameSeen, setNameSeen] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSeen, setNoteSeen] = useState<string | null>(null);
  const [armOpen, setArmOpen] = useState(false);
  const [turnChoice, setTurnChoice] = useState("");
  const [confirm, setConfirm] = useState<{ id: string; mode: "list" | "draw" } | null>(null);
  const [closeArmed, setCloseArmed] = useState(false);
  const [leaveArmed, setLeaveArmed] = useState(false);
  const [copied, setCopied] = useState(false);
  const action = useAsyncAction();

  if (data.list && budgetSeen !== data.list.budget) {
    setBudgetSeen(data.list.budget);
    setBudgetDraft(data.list.budget ? String(data.list.budget) : "");
  }
  if (data.list && nameSeen !== data.list.name) {
    setNameSeen(data.list.name);
    setNameDraft(data.list.name);
  }
  if (data.list && noteSeen !== data.list.announcement) {
    setNoteSeen(data.list.announcement);
    setNoteDraft(data.list.announcement);
  }

  if (!data.ready) return <LoadingScreen label="On ouvre la liste…" />;
  if (data.error && !data.list) {
    return (
      <div className="grid gap-4 py-6">
        <BackLink href="/listes">Mes listes</BackLink>
        <Notice tone="error">{data.error}</Notice>
      </div>
    );
  }
  if (!data.list || !data.me || !user) {
    return (
      <div className="grid gap-4 py-6">
        <BackLink href="/listes">Mes listes</BackLink>
        <Notice>Tu ne fais pas partie de cette liste.</Notice>
      </div>
    );
  }

  const list = data.list;
  const members = [...data.members].sort((a, b) => displayName(a).localeCompare(displayName(b), "fr"));
  const participants = participantsOf(list);
  const participantIds = new Set(participants);
  const drawStarted = list.drawnGiverIds.length > 0;
  const canEditRoster = !list.drawOpen && !drawStarted && !list.closed;
  const waiting = members.filter((member) => participantIds.has(member.id) && !list.drawnGiverIds.includes(member.id));
  const selectedTurn = waiting.some((member) => member.id === turnChoice) ? turnChoice : (waiting[0]?.id ?? "");
  const current = members.find((member) => member.id === list.currentTurnUid);
  const receiver = data.result ? members.find((member) => member.id === data.result?.receiverUid) ?? null : null;

  async function shareCode() {
    const url = `${window.location.origin}${withBase("/listes/rejoindre/")}?code=${list.code}`;
    const text = `Rejoins « ${list.name} » sur Secret Santa Gift. Code : ${list.code}\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: list.name, text, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid gap-4 py-4 pb-28">
      <BackLink href="/listes">Mes listes</BackLink>
      <header>
        <p className="text-sm font-extrabold tracking-[0.16em] text-gold uppercase">Secret Santa</p>
        <h1 className="font-display text-4xl leading-tight">{list.name}</h1>
      </header>

      {list.closed ? <Notice>Cette liste est fermée. On ne peut plus la rejoindre, ni lancer le tirage.</Notice> : null}

      {list.announcement ? (
        <Card>
          <p className="text-sm font-extrabold text-gold">Message de l’organisateur</p>
          <p className="mt-2 whitespace-pre-wrap text-cream/90">{list.announcement}</p>
        </Card>
      ) : null}

      {data.me.status === "pending" ? (
        <Card>
          <h2 className="font-display text-2xl">Demande envoyée</h2>
          <p className="mt-2 text-cream/75">L’organisateur doit accepter avant que tu puisses remplir ton profil.</p>
        </Card>
      ) : null}

      {data.me.status === "rejected" ? (
        <Card>
          <h2 className="font-display text-2xl">Demande refusée</h2>
          <p className="mt-2 text-cream/75">Tu peux renvoyer une demande avec le même code, si la liste est encore ouverte.</p>
        </Card>
      ) : null}

      {data.accepted ? (
        <>
          <Card className="grid gap-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-sm text-cream/70">Code d’invitation</p>
                <p className="code-chip text-2xl text-gold">{list.code}</p>
              </div>
              <button type="button" className="btn btn-ghost w-auto px-4" onClick={() => void shareCode()}>
                {copied ? "Copié" : "Partager"}
              </button>
            </div>
            <p className="text-sm leading-6 text-cream/75">
              {list.closed
                ? "La liste est fermée : ce code ne permet plus de rejoindre."
                : "Partage ce code ou le lien. La personne demande à rejoindre, puis tu acceptes sa demande. Sans ton accord, elle n’entre pas."}
            </p>
            <p className="text-sm text-cream/75">{formatBudget(list.budget)}</p>
          </Card>

          {data.inbox ? (
            <Card className="grid gap-3">
              {data.inbox === "pending" ? (
                <>
                  <h2 className="font-display text-2xl">Ton Secret Santa est curieux</h2>
                  <p className="text-cream/75">Quelqu’un aimerait voir ton arbre à souhaits. Tu ne sauras pas qui.</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      pending={action.pending}
                      onClick={() => action.run(() => respondToWishes(listId, user.uid, "accepted"))}
                    >
                      Montrer
                    </Button>
                    <Button
                      variant="ghost"
                      pending={action.pending}
                      onClick={() => action.run(() => respondToWishes(listId, user.uid, "denied"))}
                    >
                      Garder la surprise
                    </Button>
                  </div>
                </>
              ) : null}
              {data.inbox === "accepted" ? (
                <>
                  <p>Ton sapin est visible par ton Secret Santa.</p>
                  <button
                    type="button"
                    className="btn-text text-left"
                    onClick={() => action.run(() => respondToWishes(listId, user.uid, "denied"))}
                  >
                    Reprendre la surprise
                  </button>
                </>
              ) : null}
              {data.inbox === "denied" ? (
                <button
                  type="button"
                  className="btn-text text-left"
                  onClick={() => action.run(() => respondToWishes(listId, user.uid, "accepted"))}
                >
                  Finalement, montrer mon sapin
                </button>
              ) : null}
            </Card>
          ) : null}

          <Card className="grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl">Tirage</h2>
              <p className="text-sm text-cream/70">
                {list.drawnGiverIds.length} / {participants.length}
              </p>
            </div>
            {list.closed ? <p>Cette liste est fermée.</p> : null}
            {!list.closed && !list.drawOpen && !drawStarted ? <p>L’organisateur n’a pas encore ouvert le tirage.</p> : null}
            {!list.closed && !list.drawOpen && drawStarted ? <p>Le tirage est en pause. Les résultats déjà tirés restent.</p> : null}
            {!list.closed && list.drawOpen && list.currentTurnUid === user.uid ? (
              <Link href={listHref(listId, "tirage")} className="btn btn-primary">
                C’est ton tour de tirer
              </Link>
            ) : null}
            {!list.closed && list.drawOpen && current && list.currentTurnUid !== user.uid ? (
              <p>C’est au tour de {displayName(current)}.</p>
            ) : null}
            {!list.closed && list.drawOpen && !list.currentTurnUid && !current ? <p>On attend que l’organisateur désigne qui tire.</p> : null}

            {data.isOwner && !list.closed ? (
              <div className="grid gap-3 border-t border-white/10 pt-3">
                {participants.length < 2 ? <p className="text-sm text-cream/75">Il faut au moins deux personnes dans le tirage.</p> : null}
                {!list.drawOpen ? (
                  armOpen ? (
                    <div className="grid gap-2">
                      <p className="text-sm text-cream/75">
                        Tu choisiras ensuite qui tire, une personne à la fois. Tant que personne n’a tiré, tu peux encore accepter des demandes.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="ghost" onClick={() => setArmOpen(false)}>
                          Annuler
                        </Button>
                        <Button
                          pending={action.pending}
                          onClick={() =>
                            action.run(async () => {
                              await setDrawOpen(listId, true);
                              setArmOpen(false);
                            })
                          }
                        >
                          Ouvrir
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button variant="gold" disabled={participants.length < 2} onClick={() => setArmOpen(true)}>
                      Ouvrir le tirage
                    </Button>
                  )
                ) : (
                  <Button variant="ghost" pending={action.pending} onClick={() => action.run(() => setDrawOpen(listId, false))}>
                    Mettre le tirage en pause
                  </Button>
                )}

                {list.drawOpen && !list.currentTurnUid && waiting.length > 0 ? (
                  <div className="grid gap-2">
                    <label className="grid gap-1.5 text-sm font-extrabold" htmlFor="turn">
                      Qui tire maintenant ?
                      <select
                        id="turn"
                        className="field"
                        value={selectedTurn}
                        onChange={(event) => setTurnChoice(event.target.value)}
                      >
                        {waiting.map((member) => (
                          <option key={member.id} value={member.id}>
                            {displayName(member)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <Button
                      pending={action.pending}
                      disabled={!selectedTurn}
                      onClick={() => action.run(() => setTurn(listId, selectedTurn))}
                    >
                      Lui passer la main
                    </Button>
                  </div>
                ) : null}
                {list.drawOpen && list.currentTurnUid ? (
                  <button type="button" className="btn-text text-left" onClick={() => action.run(() => setTurn(listId, null))}>
                    Retirer la main
                  </button>
                ) : null}
              </div>
            ) : null}
          </Card>

          {data.isOwner && !list.closed && data.requests.length > 0 ? (
            <Link href={listHref(listId, "demandes")} className="btn btn-gold">
              {data.requests.length} demande{data.requests.length > 1 ? "s" : ""} à traiter
            </Link>
          ) : null}

          {receiver ? (
            <SecretCard listId={listId} member={receiver} access={data.theirAccess} />
          ) : null}

          <section className="grid gap-3">
            <h2 className="font-display text-2xl">Autour du sapin</h2>
            <ul className="grid gap-2">
              {members.map((member) => {
                const out = list.outOfDrawIds.includes(member.id);
                const drew = list.drawnGiverIds.includes(member.id);
                const playing = list.currentTurnUid === member.id;
                const confirming = confirm?.id === member.id;
                return (
                  <li key={member.id} className="glass grid gap-2 rounded-3xl px-3 py-2">
                    <div className="flex items-center gap-3">
                      <Avatar member={member} ring={playing} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-extrabold">
                          {displayName(member)}
                          {member.id === list.ownerId ? " · orga" : ""}
                          {member.id === user.uid ? " · toi" : ""}
                        </p>
                        <p className="text-sm text-cream/65">
                          {out
                            ? "Hors tirage"
                            : playing
                              ? "C’est son tour"
                              : drew
                                ? "A déjà tiré"
                                : "Dans le tirage"}
                        </p>
                      </div>
                    </div>
                    {data.isOwner && canEditRoster ? (
                      <div className="grid gap-2">
                        {confirming && confirm ? (
                          <div className="grid gap-2">
                            <p className="text-sm text-cream/80">
                              {confirm.mode === "list"
                                ? `${displayName(member)} quittera la liste.`
                                : out
                                  ? `${displayName(member)} retrouvera le tirage.`
                                  : `${displayName(member)} reste dans la liste, sans tirer ni être tiré.`}
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              <Button variant="ghost" onClick={() => setConfirm(null)}>
                                Annuler
                              </Button>
                              <Button
                                pending={action.pending}
                                onClick={() =>
                                  action.run(async () => {
                                    if (confirm.mode === "list") await removeMember(listId, member.id);
                                    else await setMemberInDraw(listId, member.id, out);
                                    setConfirm(null);
                                  })
                                }
                              >
                                Confirmer
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              className="btn-text text-sm"
                              onClick={() => setConfirm({ id: member.id, mode: "draw" })}
                            >
                              {out ? "Remettre au tirage" : "Hors tirage"}
                            </button>
                            {member.id !== list.ownerId ? (
                              <button
                                type="button"
                                className="btn-text text-sm"
                                onClick={() => setConfirm({ id: member.id, mode: "list" })}
                              >
                                Retirer
                              </button>
                            ) : null}
                          </div>
                        )}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>

          {data.isOwner ? (
            <Card className="grid gap-4">
              <h2 className="font-display text-2xl">Réglages</h2>
              <Field label="Nom" name="list-name" maxLength={79} value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} />
              <Button variant="ghost" pending={action.pending} onClick={() => action.run(() => renameList(listId, user.uid, nameDraft))}>
                Enregistrer le nom
              </Button>
              <Field
                label="Budget par personne (€)"
                name="budget"
                inputMode="numeric"
                value={budgetDraft}
                onChange={(event) => setBudgetDraft(event.target.value)}
              />
              <Button variant="ghost" pending={action.pending} onClick={() => action.run(() => saveBudget(listId, budgetDraft))}>
                Enregistrer le budget
              </Button>
              <TextArea
                label="Message pour tout le monde"
                name="announcement"
                maxLength={MAX_ANNOUNCEMENT - 1}
                rows={4}
                placeholder="Tirage le 20 décembre. On attend encore Léa."
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
              />
              <p className="text-sm text-cream/70">Visible par tous les membres. Annonce la date du tirage, ou les personnes encore attendues.</p>
              <Button variant="ghost" pending={action.pending} onClick={() => action.run(() => saveAnnouncement(listId, noteDraft))}>
                Publier le message
              </Button>
              {closeArmed ? (
                <div className="grid gap-2">
                  <p className="text-sm text-cream/80">
                    {list.closed
                      ? "La liste redevient ouverte : on pourra à nouveau la rejoindre et lancer le tirage."
                      : "Plus personne ne pourra la rejoindre, et le tirage s’arrête. Tu pourras la rouvrir."}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="ghost" onClick={() => setCloseArmed(false)}>
                      Annuler
                    </Button>
                    <Button
                      pending={action.pending}
                      onClick={() =>
                        action.run(async () => {
                          await setListClosed(listId, !list.closed);
                          setCloseArmed(false);
                        })
                      }
                    >
                      Confirmer
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="ghost" onClick={() => setCloseArmed(true)}>
                  {list.closed ? "Rouvrir la liste" : "Fermer la liste"}
                </Button>
              )}
              {drawStarted ? <p className="text-sm text-cream/70">Le tirage a commencé : on ne peut plus retirer quelqu’un, ni le sortir du tirage.</p> : null}
            </Card>
          ) : null}
        </>
      ) : null}

      {!data.isOwner && data.me.status !== "left" ? (
        drawStarted || list.drawOpen ? (
          <p className="text-sm text-cream/70">Le tirage a commencé : tu ne peux plus quitter la liste.</p>
        ) : leaveArmed ? (
          <Card className="grid gap-2">
            <p className="text-sm text-cream/80">
              Tu sortiras de « {list.name} ». Tu pourras redemander à entrer avec le code, tant que la liste est ouverte.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={() => setLeaveArmed(false)}>
                Annuler
              </Button>
              <Button
                pending={action.pending}
                onClick={() =>
                  action.run(async () => {
                    await leaveList(listId, user.uid);
                    router.push("/listes");
                  })
                }
              >
                Confirmer
              </Button>
            </div>
          </Card>
        ) : (
          <button type="button" className="btn-text text-left" onClick={() => setLeaveArmed(true)}>
            Quitter la liste
          </button>
        )
      ) : null}

      {action.error || data.error ? <Notice tone="error">{action.error || data.error}</Notice> : null}
      <ListNav listId={listId} />
    </div>
  );
}
