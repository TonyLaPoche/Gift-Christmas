"use client";

import { useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "ssg-onboarding";

const STEPS = [
  {
    title: "Bienvenue",
    text: "Ici, tu organises un Secret Santa. D’abord une liste, ensuite les souhaits, et le tirage quand tu le décides.",
  },
  {
    title: "Créer ou rejoindre",
    text: "Tu crées une liste, ou tu entres le code qu’un proche t’a donné. S’il t’a invité, il doit accepter ta demande.",
  },
  {
    title: "Partager ta liste",
    text: "Chaque liste a un code et un lien. Tu les envoies. La personne demande à rejoindre, et tu l’acceptes. Sans ton accord, elle n’entre pas.",
  },
];

function subscribe() {
  return () => {};
}

function alreadySeen() {
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export function Onboarding() {
  const seen = useSyncExternalStore(subscribe, alreadySeen, () => true);
  const [step, setStep] = useState(0);
  const [closed, setClosed] = useState(false);
  const current = STEPS[step];

  if (seen || closed || !current) return null;

  function finish() {
    localStorage.setItem(STORAGE_KEY, "1");
    setClosed(true);
  }

  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:items-center">
      <section className="glass w-full max-w-md rounded-3xl p-5" role="dialog" aria-labelledby="onboarding-title">
        <p className="text-sm font-extrabold text-gold">
          {step + 1} / {STEPS.length}
        </p>
        <h2 id="onboarding-title" className="mt-2 font-display text-3xl">
          {current.title}
        </h2>
        <p className="mt-3 text-base leading-7 text-cream/85">{current.text}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-ghost" onClick={finish}>
            Passer
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (last) finish();
              else setStep((value) => value + 1);
            }}
          >
            {last ? "C’est compris" : "Suivant"}
          </button>
        </div>
      </section>
    </div>
  );
}
