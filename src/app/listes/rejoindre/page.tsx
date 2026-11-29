import type { Metadata } from "next";
import { JoinListForm } from "@/components/list-forms";

export const metadata: Metadata = { title: "Rejoindre" };

export default function JoinListPage() {
  return <JoinListForm />;
}
