import type { Metadata } from "next";
import { RegisterScreen } from "@/components/auth-screen";

export const metadata: Metadata = { title: "Inscription" };

export default function RegisterPage() {
  return <RegisterScreen />;
}
