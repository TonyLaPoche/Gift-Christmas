import type { Metadata } from "next";
import { Suspense } from "react";
import { DrawPanel } from "@/components/draw-panel";
import { LoadingScreen } from "@/components/ui";

export const metadata: Metadata = { title: "Tirage" };

export default function DrawPage() {
  return (
    <Suspense fallback={<LoadingScreen label="On secoue les cadeaux…" />}>
      <DrawPanel />
    </Suspense>
  );
}
