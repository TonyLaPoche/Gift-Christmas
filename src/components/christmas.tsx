import type { CSSProperties, ReactNode } from "react";
import { TreeArt } from "@/components/icons";

function mix(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const MOTIONS = ["fall-a", "fall-b", "fall-c"] as const;

const FLAKES = Array.from({ length: 46 }, (_, index) => {
  const drift = (mix(index + 4) < 0.5 ? -1 : 1) * (12 + mix(index + 9) * 78);
  const kind = mix(index + 21);
  return {
    left: mix(index + 1) * 100,
    delay: -mix(index + 2) * 18,
    duration: 8 + mix(index + 3) * 18,
    size: kind > 0.72 ? 11 + mix(index + 11) * 8 : 2 + mix(index + 5) * 6,
    drift: `${drift}px`,
    opacity: 0.28 + mix(index + 6) * 0.62,
    motion: MOTIONS[Math.floor(mix(index + 7) * MOTIONS.length)] ?? "fall-a",
    glyph: kind > 0.72 ? "❄" : "",
  };
});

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
            className={flake.glyph ? "snowflake flake" : "snowflake"}
            style={
              {
                left: `${flake.left}%`,
                animationName: flake.motion,
                animationDelay: `${flake.delay}s`,
                animationDuration: `${flake.duration}s`,
                width: flake.glyph ? "auto" : flake.size,
                height: flake.glyph ? "auto" : flake.size,
                fontSize: flake.glyph ? flake.size : undefined,
                opacity: flake.opacity,
                "--drift": flake.drift,
              } as CSSProperties
            }
          >
            {flake.glyph}
          </span>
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
        <footer className="mt-auto px-2 pt-8 pb-28 text-center text-xs text-cream/55">
          Copyright Antoine Terrade {new Date().getFullYear()}
        </footer>
      </main>
    </div>
  );
}
