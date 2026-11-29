"use client";

import { useCallback, useRef, useState } from "react";
import { appError } from "@/lib/errors";

export function useAsyncAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false);

  const run = useCallback(async (task: () => Promise<unknown>) => {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setError(null);
    try {
      await task();
    } catch (caught) {
      setError(appError(caught, "Une erreur est survenue."));
    } finally {
      lock.current = false;
      setPending(false);
    }
  }, []);

  return { pending, error, setError, run };
}
