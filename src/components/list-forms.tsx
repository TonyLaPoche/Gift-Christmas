"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequireUser } from "@/components/guards";
import { BackLink, Button, Card, Field, LoadingScreen, Notice, SetupScreen } from "@/components/ui";
import { useAsyncAction } from "@/hooks/use-async";
import { useInviteCode } from "@/hooks/use-invite-code";
import { createList, joinList } from "@/lib/actions";
import { listHref } from "@/lib/paths";
import { normalizeCode } from "@/lib/code";
import { clearCode, rememberCode } from "@/lib/pending-code";

export function NewListForm() {
  return (
    <RequireUser>
      <NewListBody />
    </RequireUser>
  );
}

function NewListBody() {
  const { user } = useAuth();
  const router = useRouter();
  const { pending, error, run } = useAsyncAction();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");

  return (
    <div className="grid gap-4 py-4 pb-16">
      <BackLink href="/listes">Mes listes</BackLink>
      <h1 className="font-display text-4xl">Nouvelle liste</h1>
      <p className="text-cream/75">Donne-lui un nom, et un budget cadeau si tu le connais déjà. Par exemple 50 € par personne.</p>
      <Card>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!user) return;
            void run(async () => {
              const listId = await createList(user.uid, name, budget);
              router.replace(listHref(listId));
            });
          }}
        >
          <Field
            label="Nom de la liste"
            name="name"
            required
            maxLength={79}
            autoComplete="off"
            placeholder="Noël chez les Martin"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Field
            label="Budget par personne (€)"
            name="budget"
            inputMode="numeric"
            placeholder="50"
            value={budget}
            onChange={(event) => setBudget(event.target.value)}
          />
          {error ? <Notice tone="error">{error}</Notice> : null}
          <Button type="submit" pending={pending}>
            Créer la liste
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function JoinListForm() {
  const { user, ready, configured } = useAuth();
  const router = useRouter();
  const { pending, error, run } = useAsyncAction();
  const incoming = useInviteCode();
  const [draft, setDraft] = useState<string | null>(null);
  const code = draft ?? incoming;

  useEffect(() => {
    const fromQuery = normalizeCode(new URLSearchParams(window.location.search).get("code") ?? "");
    if (fromQuery) rememberCode(fromQuery);
    if (ready && configured && !user) router.replace("/connexion");
  }, [ready, configured, user, router]);

  if (!ready) return <LoadingScreen />;
  if (!configured) return <SetupScreen />;
  if (!user) return <LoadingScreen />;

  return (
    <div className="grid gap-4 py-4 pb-16">
      <BackLink href="/listes">Mes listes</BackLink>
      <h1 className="font-display text-4xl">Rejoindre une liste</h1>
      <p className="text-cream/75">Entre le code à 6 caractères. L’organisateur devra accepter ta demande.</p>
      <Card>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              const listId = await joinList(user.uid, normalizeCode(code));
              clearCode();
              router.replace(listHref(listId));
            });
          }}
        >
          <Field
            label="Code"
            name="code"
            required
            minLength={6}
            maxLength={6}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            placeholder="AB23CD"
            className="code-chip text-center uppercase"
            value={code}
            onChange={(event) => setDraft(normalizeCode(event.target.value))}
          />
          {error ? <Notice tone="error">{error}</Notice> : null}
          <Button type="submit" pending={pending} disabled={code.length < 6}>
            Demander à rejoindre
          </Button>
        </form>
      </Card>
    </div>
  );
}
