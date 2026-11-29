"use client";

import { useSyncExternalStore } from "react";
import { normalizeCode } from "@/lib/code";
import { peekCode } from "@/lib/pending-code";

function subscribe() {
  return () => {};
}

function readInviteCode() {
  const fromQuery = normalizeCode(new URLSearchParams(window.location.search).get("code") ?? "");
  return fromQuery || peekCode();
}

export function useInviteCode() {
  return useSyncExternalStore(subscribe, readInviteCode, () => "");
}

export function useHasInviteCode() {
  return useSyncExternalStore(subscribe, () => peekCode().length === 6, () => false);
}
