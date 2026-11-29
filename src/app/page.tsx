import type { Metadata } from "next";
import { Landing } from "@/components/auth-screen";

export const metadata: Metadata = {
  title: "Secret Santa Gift",
};

export default function HomePage() {
  return <Landing />;
}
