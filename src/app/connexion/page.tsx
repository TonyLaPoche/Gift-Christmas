import type { Metadata } from "next";
import { LoginScreen } from "@/components/auth-screen";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return <LoginScreen />;
}
