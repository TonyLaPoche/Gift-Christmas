"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { LogoMark, TreeArt } from "@/components/icons";
import { Button, Card, Field, LoadingScreen, Notice, SetupScreen } from "@/components/ui";
import { useAsyncAction } from "@/hooks/use-async";
import { useHasInviteCode } from "@/hooks/use-invite-code";
import { loginAccount, registerAccount } from "@/lib/actions";
import { peekCode } from "@/lib/pending-code";

function useRedirectIfSignedIn() {
  const { user, ready, configured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready || !configured || !user) return;
    router.replace(peekCode() ? "/listes/rejoindre" : "/listes");
  }, [ready, configured, user, router]);

  return { user, ready, configured };
}

export function Landing() {
  const { user, ready, configured } = useRedirectIfSignedIn();
  if (!ready) return <LoadingScreen />;
  if (!configured) return <SetupScreen />;
  if (user) return <LoadingScreen label="On rentre au salon…" />;

  return (
    <div className="flex flex-1 flex-col gap-5 py-4 pb-10">
      <div className="flex items-center gap-3">
        <LogoMark />
        <p className="text-sm font-extrabold tracking-[0.18em] text-gold uppercase">Noël entre nous</p>
      </div>
      <div>
        <h1 className="font-display text-4xl leading-[0.95] sm:text-5xl">Secret Santa Gift</h1>
        <p className="mt-3 text-lg leading-7 text-cream/80">
          Le tirage au sort de Noël, sans papier dans le chapeau. Chacun accroche ses souhaits au sapin, et ne les montre que s’il le décide.
        </p>
      </div>
      <div className="flex justify-center">
        <TreeArt className="tree-sway h-36 w-28" />
      </div>
      <div className="grid gap-3">
        <Link href="/inscription" className="btn btn-primary">
          Créer mon compte
        </Link>
        <Link href="/connexion" className="btn btn-ghost">
          J’ai déjà un compte
        </Link>
      </div>
    </div>
  );
}

export function LoginScreen() {
  const gate = useRedirectIfSignedIn();
  const router = useRouter();
  const { pending, error, run } = useAsyncAction();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const hasCode = useHasInviteCode();

  if (!gate.ready) return <LoadingScreen />;
  if (!gate.configured) return <SetupScreen />;
  if (gate.user) return <LoadingScreen label="On rentre au salon…" />;

  return (
    <div className="flex flex-1 flex-col justify-center gap-5 py-8 pb-16">
      <Link href="/" className="text-sm font-extrabold text-gold">
        Retour
      </Link>
      <h1 className="font-display text-4xl">Bon retour</h1>
      <p className="text-cream/75">Connecte-toi avec l’e-mail de ton compte.</p>
      {hasCode ? <Notice>Le code d’invitation t’attend juste après la connexion.</Notice> : null}
      <Card>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              await loginAccount(email, password);
              router.replace(peekCode() ? "/listes/rejoindre" : "/listes");
            });
          }}
        >
          <Field
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Field
            label="Mot de passe"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error ? <Notice tone="error">{error}</Notice> : null}
          <Button type="submit" pending={pending}>
            Entrer
          </Button>
        </form>
      </Card>
      <p className="text-center text-sm">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-extrabold text-gold">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}

export function RegisterScreen() {
  const gate = useRedirectIfSignedIn();
  const router = useRouter();
  const { pending, error, run } = useAsyncAction();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  if (!gate.ready) return <LoadingScreen />;
  if (!gate.configured) return <SetupScreen />;
  if (gate.user) return <LoadingScreen label="On prépare ton manteau…" />;

  return (
    <div className="flex flex-1 flex-col justify-center gap-5 py-8 pb-16">
      <Link href="/" className="text-sm font-extrabold text-gold">
        Retour
      </Link>
      <h1 className="font-display text-4xl">Créer un compte</h1>
      <p className="text-cream/75">Un e-mail et un mot de passe suffisent pour rejoindre la fête.</p>
      <Card>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (password !== confirm) {
              setLocalError("Les deux mots de passe ne correspondent pas.");
              return;
            }
            setLocalError(null);
            void run(async () => {
              await registerAccount(email, password);
              router.replace(peekCode() ? "/listes/rejoindre" : "/listes");
            });
          }}
        >
          <Field
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Field
            label="Mot de passe"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Field
            label="Confirmer le mot de passe"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
          {localError || error ? <Notice tone="error">{localError || error}</Notice> : null}
          <Button type="submit" pending={pending}>
            Créer mon compte
          </Button>
        </form>
      </Card>
      <p className="text-center text-sm">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-extrabold text-gold">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
