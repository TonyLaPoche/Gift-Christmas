import type { CSSProperties, ReactNode } from "react";
import { TreeArt } from "@/components/icons";

const FLAKES = Array.from({ length: 26 }, (_, index) => ({
  left: (index * 37) % 100,
  delay: (index % 9) * 0.55,
  duration: 9 + (index % 8),
  size: 4 + (index % 5) * 2,
  drift: `${(index % 2 === 0 ? 1 : -1) * (16 + (index % 6) * 6)}px`,
  opacity: 0.35 + (index % 4) * 0.15,
}));

export function ChristmasScene({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-hidden text-cream">
      <div className="sky pointer-events-none absolute inset-0" />
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <div className="garland" aria-hidden>
        {Array.from({ length: 14 }, (_, index) => (
          <span key={index} className="bulb" />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
        {FLAKES.map((flake, index) => (
          <span
            key={index}
            className="snowflake"
            style={
              {
                left: `${flake.left}%`,
                animationDelay: `${flake.delay}s`,
                animationDuration: `${flake.duration}s`,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity,
                "--drift": flake.drift,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="forest" aria-hidden>
        <TreeArt className="tree-sway absolute bottom-6 left-[-1.2rem] h-40 w-28 opacity-90" />
        <TreeArt className="tree-sway absolute right-[-1.4rem] bottom-2 h-48 w-32 opacity-80" />
        <div className="ground" />
      </div>
      <main
        id="contenu"
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 pt-[max(2.8rem,env(safe-area-inset-top))]"
      >
        {children}
      </main>
    </div>
  );
}
