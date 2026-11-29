import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileEditor } from "@/components/profile-editor";
import { LoadingScreen } from "@/components/ui";

export const metadata: Metadata = { title: "Profil" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<LoadingScreen label="On retrouve ton profil…" />}>
      <ProfileEditor />
    </Suspense>
  );
}
