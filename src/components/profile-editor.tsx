"use client";

import { useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequireUser } from "@/components/guards";
import { ListNav } from "@/components/list-nav";
import { Avatar, Button, Card, Field, LoadingScreen, Notice, TextArea } from "@/components/ui";
import { WishTree } from "@/components/wish-tree";
import { useAsyncAction } from "@/hooks/use-async";
import { useList, useListId, useWishes } from "@/hooks/use-list";
import { addWish, removeWish, updateMemberProfile, uploadMemberPhoto } from "@/lib/actions";
import { MAX_WISHES } from "@/lib/types";

export function ProfileEditor() {
  return (
    <RequireUser>
      <ProfileBody />
    </RequireUser>
  );
}

function ProfileBody() {
  const listId = useListId();
  const { user } = useAuth();
  const data = useList(listId);
  const fileRef = useRef<HTMLInputElement>(null);
  const [firstName, setFirstName] = useState<string | null>(null);
  const [lastName, setLastName] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const profileAction = useAsyncAction();
  const photoAction = useAsyncAction();
  const wishAction = useAsyncAction();
  const wishes = useWishes(listId, user?.uid ?? null, Boolean(data.accepted));

  if (!data.ready) return <LoadingScreen label="On retrouve ton profil…" />;
  if (!data.me || !user) {
    return (
      <div className="py-6">
        <Notice>Tu ne fais pas partie de cette liste.</Notice>
      </div>
    );
  }

  const first = firstName ?? data.me.firstName;
  const last = lastName ?? data.me.lastName;

  return (
    <div className="grid gap-4 py-4 pb-28">
      <header>
        <p className="text-sm font-extrabold text-gold">Ton sapin</p>
        <h1 className="font-display text-4xl">Profil</h1>
      </header>

      {data.me.status !== "accepted" ? (
        <Card>
          <p>Tu pourras remplir ton profil quand l’organisateur aura accepté ta demande.</p>
        </Card>
      ) : (
        <>
          <Card className="grid gap-4">
            <div className="flex items-center gap-4">
              <Avatar member={{ ...data.me, firstName: first, lastName: last }} size="h-20 w-20" />
              <div className="grid gap-1">
                <button type="button" className="btn-text text-left" onClick={() => fileRef.current?.click()}>
                  {photoAction.pending ? "Envoi de la photo…" : "Changer la photo"}
                </button>
                <p className="text-sm text-cream/65">Visible par les gens de la liste.</p>
              </div>
              <input
                ref={fileRef}
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  void photoAction.run(() => uploadMemberPhoto(listId, user.uid, file));
                }}
              />
            </div>
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                void profileAction.run(() => updateMemberProfile(listId, user.uid, { firstName: first, lastName: last }));
              }}
            >
              <Field label="Prénom" name="firstName" required maxLength={39} value={first} onChange={(event) => setFirstName(event.target.value)} />
              <Field label="Nom" name="lastName" maxLength={39} value={last} onChange={(event) => setLastName(event.target.value)} />
              {profileAction.error ? <Notice tone="error">{profileAction.error}</Notice> : null}
              <Button type="submit" pending={profileAction.pending}>
                Enregistrer
              </Button>
            </form>
            {photoAction.error ? <Notice tone="error">{photoAction.error}</Notice> : null}
          </Card>

          <Card className="grid gap-4">
            <div>
              <h2 className="font-display text-3xl">Arbre à souhaits</h2>
              <p className="mt-1 text-sm text-cream/75">
                Jusqu’à {MAX_WISHES} idées. Ton Secret Santa ne les voit que si tu acceptes sa demande.
              </p>
            </div>
            <WishTree
              wishes={wishes.wishes}
              onRemove={(wishId) => wishAction.run(() => removeWish(listId, user.uid, wishId))}
            />
            {wishes.wishes.length >= MAX_WISHES ? (
              <p className="text-sm text-cream/75">Le sapin est plein.</p>
            ) : (
              <form
                className="grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void wishAction.run(async () => {
                    await addWish(listId, user.uid, title, note);
                    setTitle("");
                    setNote("");
                  });
                }}
              >
                <Field
                  label="Un souhait"
                  name="title"
                  maxLength={79}
                  placeholder="Un plaid tout doux"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
                <TextArea
                  label="Détail, si tu veux"
                  name="note"
                  maxLength={279}
                  placeholder="Taille, couleur, un lien…"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
                <Button type="submit" variant="gold" pending={wishAction.pending}>
                  Accrocher au sapin
                </Button>
              </form>
            )}
            {wishAction.error || wishes.error ? <Notice tone="error">{wishAction.error || wishes.error}</Notice> : null}
          </Card>
        </>
      )}
      <ListNav listId={listId} />
    </div>
  );
}
