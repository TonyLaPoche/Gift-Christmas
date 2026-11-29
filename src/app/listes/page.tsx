import type { Metadata } from "next";
import { ListsHome } from "@/components/lists-home";

export const metadata: Metadata = { title: "Mes listes" };

export default function ListsPage() {
  return <ListsHome />;
}
