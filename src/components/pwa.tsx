"use client";

import { useEffect } from "react";
import { withBase } from "@/lib/paths";

export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(withBase("/sw.js")).catch(() => undefined);
  }, []);

  return null;
}
