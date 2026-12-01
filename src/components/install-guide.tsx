"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { clearInstallPrompt, currentInstallPrompt, subscribeInstallPrompt } from "@/lib/install-prompt";

const IPHONE = [
  { mark: "⬆", label: "Partager" },
  { mark: "+", label: "Écran d’accueil" },
  { mark: "✓", label: "Ajouter" },
];

const ANDROID = [
  { mark: "⋮", label: "Le menu" },
  { mark: "↓", label: "Installer" },
];

function installedNow() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function InstallGuide() {
  const canPrompt = useSyncExternalStore(subscribeInstallPrompt, () => currentInstallPrompt() !== null, () => false);
  const installed = useSyncExternalStore(subscribeInstallPrompt, installedNow, () => false);

  return (
    <section className="glass grid gap-3 rounded-3xl p-4">
      <h2 className="font-display text-2xl">Sur l’écran d’accueil</h2>
      {installed ? <p className="text-sm font-extrabold text-gold">Déjà installée.</p> : null}
      {!installed && canPrompt ? (
        <Button
          onClick={() => {
            const prompt = currentInstallPrompt();
            if (!prompt) return;
            void prompt.prompt().finally(() => clearInstallPrompt());
          }}
        >
          Installer
        </Button>
      ) : null}
      {installed ? null : (
        <div className="help-roles">
          <div className="help-role">
            <h3 className="font-display text-xl">iPhone</h3>
            <ul className="grid gap-2">
              {IPHONE.map((step) => (
                <li key={step.label}>
                  <span className="help-pip" aria-hidden>
                    {step.mark}
                  </span>
                  {step.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="help-role">
            <h3 className="font-display text-xl">Android</h3>
            <ul className="grid gap-2">
              {ANDROID.map((step) => (
                <li key={step.label}>
                  <span className="help-pip" aria-hidden>
                    {step.mark}
                  </span>
                  {step.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
