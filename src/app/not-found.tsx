import Link from "next/link";
import { TreeArt } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
      <TreeArt className="h-32 w-24" />
      <h1 className="font-display text-4xl">Cette page s’est perdue dans la neige</h1>
      <Link href="/" className="btn btn-primary max-w-xs">
        Retour à l’accueil
      </Link>
    </div>
  );
}
