import { pickReceiver, receiverOptions } from "../src/lib/derangement";

function permutations(items: string[]): string[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, index) =>
    permutations(items.filter((_, itemIndex) => itemIndex !== index)).map((perm) => [item, ...perm]),
  );
}

function assertBranches(ids: string[], order: string[], taken: string[] = [], drawn: string[] = []) {
  if (order.length === 0) {
    if (new Set(taken).size !== ids.length) throw new Error("Tirage incomplet");
    return;
  }
  const [me, ...rest] = order;
  if (!me) return;
  const options = receiverOptions(me, ids, taken, drawn);
  if (options.length === 0) {
    throw new Error(`Aucune option pour ${me} avec déjà tirés ${drawn.join(",")}`);
  }
  for (const pick of options) {
    if (pick === me || taken.includes(pick)) throw new Error(`Choix illégal ${me} -> ${pick}`);
    assertBranches(ids, rest, [...taken, pick], [...drawn, me]);
  }
}

for (let size = 2; size <= 4; size += 1) {
  const ids = Array.from({ length: size }, (_, index) => `p${index}`);
  for (const order of permutations(ids)) assertBranches(ids, order);
}

function shuffled(ids: string[]) {
  const order = [...ids];
  for (let cursor = order.length - 1; cursor > 0; cursor -= 1) {
    const swap = Math.floor(Math.random() * (cursor + 1));
    const current = order[cursor] ?? "";
    order[cursor] = order[swap] ?? current;
    order[swap] = current;
  }
  return order;
}

let randomCases = 0;
for (let size = 5; size <= 10; size += 1) {
  const ids = Array.from({ length: size }, (_, index) => `p${index}`);
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const taken: string[] = [];
    const drawn: string[] = [];
    for (const me of shuffled(ids)) {
      const pick = pickReceiver(me, ids, taken, drawn);
      if (!pick || pick === me || taken.includes(pick)) {
        throw new Error(`Tirage impossible pour ${size} personnes`);
      }
      taken.push(pick);
      drawn.push(me);
    }
    if (new Set(taken).size !== size) throw new Error("Doublon dans le tirage");
    randomCases += 1;
  }
}

console.log(`Tirages valides : tailles 2 à 4 exhaustives, ${randomCases} scénarios plus grands.`);
