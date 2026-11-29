import type { Metadata } from "next";
import { NewListForm } from "@/components/list-forms";

export const metadata: Metadata = { title: "Nouvelle liste" };

export default function NewListPage() {
  return <NewListForm />;
}
