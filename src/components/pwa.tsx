"use client";

import { useEffect } from "react";
import { stashInstallPrompt } from "@/lib/install-prompt";
import { withBase } from "@/lib/paths";

export function PwaRegister() {
  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as Event & {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
      };
      stashInstallPrompt(promptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(withBase("/sw.js"), { scope: withBase("/") }).catch(() => undefined);
    }

    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  return null;
}
