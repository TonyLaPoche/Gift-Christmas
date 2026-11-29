"use client";

import { TreeArt } from "@/components/icons";
import type { Wish } from "@/lib/types";

const COLORS = ["#c81e3a", "#f0d78c", "#2f9d62", "#d7ecff", "#e04358", "#e0b15a", "#8fd0b0", "#fff8ee"];
const SLOTS = [
  { top: "18%", left: "50%" },
  { top: "33%", left: "34%" },
  { top: "34%", left: "67%" },
  { top: "49%", left: "27%" },
  { top: "50%", left: "50%" },
  { top: "49%", left: "73%" },
  { top: "66%", left: "39%" },
  { top: "67%", left: "62%" },
];

export function WishTree({
  wishes,
  onRemove,
}: {
  wishes: Wish[];
  onRemove?: (wishId: string) => void;
}) {
  return (
    <div className="grid gap-4">
      <div className="relative mx-auto h-72 w-56">
        <TreeArt className="absolute inset-0 h-full w-full" />
        {wishes.slice(0, SLOTS.length).map((wish, index) => {
          const slot = SLOTS[index];
          if (!slot) return null;
          const color = COLORS[index % COLORS.length];
          return (
            <span
              key={wish.id}
              className="ornament"
              style={{ top: slot.top, left: slot.left, background: color }}
              title={wish.title}
            />
          );
        })}
      </div>
      {wishes.length === 0 ? (
        <p className="text-center text-sm text-cream/75">Le sapin attend encore ses premières idées.</p>
      ) : (
        <ul className="grid gap-2">
          {wishes.map((wish, index) => (
            <li key={wish.id} className="glass flex items-start gap-3 rounded-2xl px-3 py-2">
              <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold">{wish.title}</span>
                {wish.note ? <span className="block text-sm text-cream/75">{wish.note}</span> : null}
              </span>
              {onRemove ? (
                <button type="button" className="btn-text min-h-10 px-1" onClick={() => onRemove(wish.id)}>
                  Retirer
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
