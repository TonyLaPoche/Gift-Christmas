function randomIndex(size: number) {
  if (size <= 1) return 0;
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return (buffer[0] ?? 0) % size;
}

function canAssign(givers: readonly string[], receivers: readonly string[]) {
  if (givers.length !== receivers.length) return false;

  const edges = givers.map((giver) =>
    receivers.flatMap((receiver, index) => (receiver === giver ? [] : [index])),
  );
  const pair = new Array<number>(receivers.length).fill(-1);

  const visit = (giverIndex: number, seen: boolean[]): boolean => {
    for (const receiverIndex of edges[giverIndex] ?? []) {
      if (seen[receiverIndex]) continue;
      seen[receiverIndex] = true;
      const takenBy = pair[receiverIndex];
      if (takenBy === -1 || (takenBy !== undefined && visit(takenBy, seen))) {
        pair[receiverIndex] = giverIndex;
        return true;
      }
    }
    return false;
  };

  let matched = 0;
  for (let index = 0; index < givers.length; index += 1) {
    if (visit(index, new Array<boolean>(receivers.length).fill(false))) matched += 1;
  }
  return matched === givers.length;
}

export function receiverOptions(
  me: string,
  acceptedIds: readonly string[],
  taken: readonly string[],
  drawnGiverIds: readonly string[],
) {
  const takenSet = new Set(taken);
  const drawn = new Set(drawnGiverIds);
  const remainingGivers = acceptedIds.filter((id) => id !== me && !drawn.has(id));

  return acceptedIds.filter((candidate) => {
    if (candidate === me || takenSet.has(candidate)) return false;
    const remainingReceivers = acceptedIds.filter((id) => id !== candidate && !takenSet.has(id));
    return canAssign(remainingGivers, remainingReceivers);
  });
}

export function pickReceiver(
  me: string,
  acceptedIds: readonly string[],
  taken: readonly string[],
  drawnGiverIds: readonly string[],
) {
  const options = receiverOptions(me, acceptedIds, taken, drawnGiverIds);
  if (options.length === 0) return null;
  return options[randomIndex(options.length)] ?? null;
}
