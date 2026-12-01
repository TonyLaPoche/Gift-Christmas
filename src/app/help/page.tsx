import type { Metadata } from "next";
import { Suspense } from "react";
import { HelpScreen } from "@/components/help-screen";
import { LoadingScreen } from "@/components/ui";

export const metadata: Metadata = { title: "Aide" };

export default function HelpPage() {
  return (
    <Suspense fallback={<LoadingScreen label="On ouvre l’aide…" />}>
      <HelpScreen />
    </Suspense>
  );
}
