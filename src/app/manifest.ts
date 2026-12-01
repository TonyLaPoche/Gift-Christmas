import type { MetadataRoute } from "next";
import { withBase } from "@/lib/paths";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Secret Santa Gift",
    short_name: "Santa Gift",
    description: "Tirage au sort de Secret Santa, listes et arbres à souhaits.",
    start_url: withBase("/"),
    scope: withBase("/"),
    id: withBase("/"),
    display: "standalone",
    background_color: "#07140f",
    theme_color: "#10281c",
    lang: "fr",
    categories: ["lifestyle", "social"],
    icons: [
      { src: withBase("/icons/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: withBase("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: withBase("/icons/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Mes listes",
        short_name: "Listes",
        url: withBase("/listes/"),
        description: "Ouvrir tes listes Secret Santa",
        icons: [{ src: withBase("/icons/icon-192.png"), sizes: "192x192" }],
      },
    ],
  };
}
