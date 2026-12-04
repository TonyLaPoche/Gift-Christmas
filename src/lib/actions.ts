import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { parseBudget, randomCode } from "@/lib/code";
import { pickReceiver } from "@/lib/derangement";
import { getFirebase } from "@/lib/firebase";
import { MAX_ANNOUNCEMENT } from "@/lib/types";
import { asList, asTaken, participantsOf } from "@/lib/parse";
import type { WishAccess } from "@/lib/types";

export async function registerAccount(email: string, password: string) {
  const { auth, db } = getFirebase();
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  try {
    await setDoc(doc(db, "users", credential.user.uid), {
      email: credential.user.email,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Le compte Auth existe déjà : l'application reste utilisable sans cette fiche.
  }
  return credential.user;
}

export async function loginAccount(email: string, password: string) {
  const { auth } = getFirebase();
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function createList(uid: string, name: string, budgetInput: string) {
  const cleanName = name.trim();
  const budget = parseBudget(budgetInput);
  if (cleanName.length < 2) throw new Error("Donne un nom à la liste.");

  const { db } = getFirebase();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = randomCode();
    const codeRef = doc(db, "codes", code);
    const existing = await getDoc(codeRef);
    if (existing.exists()) continue;

    const listRef = doc(collection(db, "lists"));
    const batch = writeBatch(db);
    batch.set(listRef, {
      name: cleanName,
      code,
      ownerId: uid,
      budget,
      drawOpen: false,
      currentTurnUid: null,
      acceptedIds: [uid],
      pendingIds: [],
      drawnGiverIds: [],
      createdAt: serverTimestamp(),
    });
    batch.set(codeRef, { listId: listRef.id, name: cleanName, ownerId: uid });
    batch.set(doc(db, "lists", listRef.id, "members", uid), {
      status: "accepted",
      firstName: "",
      lastName: "",
      photoURL: "",
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, "lists", listRef.id, "secrets", "pool"), { taken: [], pick: null });
    batch.set(doc(db, "users", uid, "memberships", listRef.id), {
      listId: listRef.id,
      name: cleanName,
      code,
      status: "accepted",
      role: "owner",
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return listRef.id;
    } catch (error) {
      const codeName = typeof error === "object" && error && "code" in error ? String(error.code) : "";
      if (codeName === "already-exists") continue;
      throw error;
    }
  }

  throw new Error("Impossible de créer un code pour l’instant. Réessaie.");
}

export async function joinList(uid: string, rawCode: string) {
  const code = rawCode.trim().toUpperCase();
  const { auth, db } = getFirebase();
  const email = auth.currentUser?.email;
  if (!email) throw new Error("Connecte-toi avec un e-mail pour rejoindre une liste.");

  const codeSnap = await getDoc(doc(db, "codes", code));
  if (!codeSnap.exists()) throw new Error("Ce code ne correspond à aucune liste.");

  const listId = String(codeSnap.data().listId ?? "");
  const name = String(codeSnap.data().name ?? "Liste");
  if (!listId) throw new Error("Ce code ne correspond à aucune liste.");

  const memberRef = doc(db, "lists", listId, "members", uid);
  const memberSnap = await getDoc(memberRef);
  if (memberSnap.exists()) {
    const status = String(memberSnap.data().status ?? "");
    if (status === "removed") throw new Error("L’organisateur t’a retiré de cette liste.");
    if (status === "accepted" || status === "pending") return listId;
  }

  const batch = writeBatch(db);
  const membershipRef = doc(db, "users", uid, "memberships", listId);
  if (!memberSnap.exists()) {
    batch.set(memberRef, {
      status: "pending",
      firstName: "",
      lastName: "",
      photoURL: "",
      createdAt: serverTimestamp(),
    });
    batch.set(membershipRef, {
      listId,
      name,
      code,
      status: "pending",
      role: "member",
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(memberRef, { status: "pending" });
    batch.update(membershipRef, { status: "pending", updatedAt: serverTimestamp() });
  }

  batch.update(doc(db, "lists", listId), { pendingIds: arrayUnion(uid) });
  batch.set(doc(db, "lists", listId, "requests", uid), {
    email,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    if (code === "permission-denied") throw new Error("Cette liste est fermée.");
    throw error;
  }
  return listId;
}

export async function acceptRequest(listId: string, memberUid: string) {
  const { db } = getFirebase();
  const batch = writeBatch(db);
  batch.update(doc(db, "lists", listId, "members", memberUid), { status: "accepted" });
  batch.update(doc(db, "lists", listId), {
    acceptedIds: arrayUnion(memberUid),
    pendingIds: arrayRemove(memberUid),
  });
  batch.update(doc(db, "users", memberUid, "memberships", listId), {
    status: "accepted",
    updatedAt: serverTimestamp(),
  });
  batch.delete(doc(db, "lists", listId, "requests", memberUid));
  await batch.commit();
}

export async function rejectRequest(listId: string, memberUid: string) {
  const { db } = getFirebase();
  const batch = writeBatch(db);
  batch.update(doc(db, "lists", listId, "members", memberUid), { status: "rejected" });
  batch.update(doc(db, "lists", listId), { pendingIds: arrayRemove(memberUid) });
  batch.update(doc(db, "users", memberUid, "memberships", listId), {
    status: "rejected",
    updatedAt: serverTimestamp(),
  });
  batch.delete(doc(db, "lists", listId, "requests", memberUid));
  await batch.commit();
}

export async function renameList(listId: string, uid: string, name: string) {
  const cleanName = name.trim();
  if (cleanName.length < 2) throw new Error("Le nom est un peu court.");
  const { db } = getFirebase();
  const listRef = doc(db, "lists", listId);
  const snap = await getDoc(listRef);
  if (!snap.exists()) throw new Error("Liste introuvable.");
  const code = String(snap.data().code ?? "");
  const batch = writeBatch(db);
  batch.update(listRef, { name: cleanName });
  batch.update(doc(db, "codes", code), { name: cleanName });
  batch.update(doc(db, "users", uid, "memberships", listId), {
    name: cleanName,
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function saveBudget(listId: string, budgetInput: string) {
  const budget = parseBudget(budgetInput);
  const { db } = getFirebase();
  await updateDoc(doc(db, "lists", listId), { budget });
}

export async function setDrawOpen(listId: string, drawOpen: boolean) {
  const { db } = getFirebase();
  await updateDoc(doc(db, "lists", listId), {
    drawOpen,
    ...(drawOpen ? {} : { currentTurnUid: null }),
  });
}

export async function setTurn(listId: string, memberUid: string | null) {
  const { db } = getFirebase();
  await updateDoc(doc(db, "lists", listId), { currentTurnUid: memberUid });
}

export async function drawPerson(listId: string, uid: string) {
  const { db } = getFirebase();
  const listRef = doc(db, "lists", listId);
  const poolRef = doc(db, "lists", listId, "secrets", "pool");
  const resultRef = doc(db, "lists", listId, "results", uid);

  return runTransaction(db, async (tx) => {
    const listSnap = await tx.get(listRef);
    const poolSnap = await tx.get(poolRef);
    if (!listSnap.exists() || !poolSnap.exists()) throw new Error("Liste introuvable.");

    const list = asList(listSnap.data());
    const taken = asTaken(poolSnap.data());
    if (list.closed) throw new Error("Cette liste est fermée.");
    if (!list.drawOpen) throw new Error("Le tirage n’est pas ouvert.");
    if (list.currentTurnUid !== uid) throw new Error("Ce n’est pas ton tour.");
    if (list.drawnGiverIds.includes(uid)) throw new Error("Tu as déjà tiré quelqu’un.");

    if (list.outOfDrawIds.includes(uid)) throw new Error("Tu es hors tirage.");
    const pick = pickReceiver(uid, participantsOf(list), taken, list.drawnGiverIds);
    if (!pick) {
      throw new Error("Il faut au moins deux personnes dans la liste pour tirer au sort.");
    }

    tx.update(poolRef, { taken: [...taken, pick], pick });
    tx.set(resultRef, { receiverUid: pick });
    tx.update(listRef, {
      currentTurnUid: null,
      drawnGiverIds: [...list.drawnGiverIds, uid],
    });
    return pick;
  });
}

export async function requestWishes(listId: string, receiverUid: string) {
  const { db } = getFirebase();
  const inboxRef = doc(db, "lists", listId, "inbox", receiverUid);
  const snap = await getDoc(inboxRef);
  if (!snap.exists()) {
    await setDoc(inboxRef, { wishAccess: "pending" });
    return;
  }
  const current = String(snap.data().wishAccess ?? "");
  if (current === "pending" || current === "accepted") return;
  await updateDoc(inboxRef, { wishAccess: "pending" });
}

export async function respondToWishes(listId: string, uid: string, wishAccess: Extract<WishAccess, "accepted" | "denied">) {
  const { db } = getFirebase();
  await updateDoc(doc(db, "lists", listId, "inbox", uid), { wishAccess });
}

export async function updateMemberProfile(
  listId: string,
  uid: string,
  input: { firstName: string; lastName: string },
) {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  if (firstName.length < 2) throw new Error("Ajoute au moins ton prénom.");
  const { db } = getFirebase();
  await updateDoc(doc(db, "lists", listId, "members", uid), { firstName, lastName });
}

export async function saveAnnouncement(listId: string, message: string) {
  const announcement = message.trim();
  if (announcement.length >= MAX_ANNOUNCEMENT) throw new Error("Le message est trop long.");
  const { db } = getFirebase();
  await updateDoc(doc(db, "lists", listId), { announcement });
}

export async function setListClosed(listId: string, closed: boolean) {
  const { db } = getFirebase();
  await updateDoc(
    doc(db, "lists", listId),
    closed ? { closed: true, drawOpen: false, currentTurnUid: null } : { closed: false },
  );
}

export async function leaveList(listId: string, uid: string) {
  const { db } = getFirebase();
  const listRef = doc(db, "lists", listId);
  const listSnap = await getDoc(listRef);
  if (!listSnap.exists()) throw new Error("Liste introuvable.");
  const data = listSnap.data();
  if (data.ownerId === uid) throw new Error("En tant qu’organisateur, tu fermes la liste au lieu de la quitter.");
  const drawn = Array.isArray(data.drawnGiverIds) ? data.drawnGiverIds : [];
  if (data.drawOpen === true || drawn.length > 0) throw new Error("Le tirage a commencé : tu ne peux plus quitter la liste.");

  const accepted = Array.isArray(data.acceptedIds) ? data.acceptedIds : [];
  const pending = Array.isArray(data.pendingIds) ? data.pendingIds : [];
  const outside = Array.isArray(data.outOfDrawIds) ? data.outOfDrawIds : [];
  const batch = writeBatch(db);
  batch.update(doc(db, "lists", listId, "members", uid), { status: "left" });
  if (accepted.includes(uid) || pending.includes(uid) || outside.includes(uid)) {
    const patch: {
      acceptedIds: ReturnType<typeof arrayRemove>;
      pendingIds: ReturnType<typeof arrayRemove>;
      outOfDrawIds?: ReturnType<typeof arrayRemove>;
    } = {
      acceptedIds: arrayRemove(uid),
      pendingIds: arrayRemove(uid),
    };
    if (Array.isArray(data.outOfDrawIds)) patch.outOfDrawIds = arrayRemove(uid);
    batch.update(listRef, patch);
  }
  if (pending.includes(uid)) batch.delete(doc(db, "lists", listId, "requests", uid));
  batch.update(doc(db, "users", uid, "memberships", listId), {
    status: "left",
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function setMemberInDraw(listId: string, memberUid: string, inDraw: boolean) {
  const { db } = getFirebase();
  await updateDoc(doc(db, "lists", listId), {
    outOfDrawIds: inDraw ? arrayRemove(memberUid) : arrayUnion(memberUid),
  });
}

export async function removeMember(listId: string, memberUid: string) {
  const { db } = getFirebase();
  const listRef = doc(db, "lists", listId);
  const listSnap = await getDoc(listRef);
  const patch: { acceptedIds: ReturnType<typeof arrayRemove>; pendingIds: ReturnType<typeof arrayRemove>; outOfDrawIds?: ReturnType<typeof arrayRemove> } = {
    acceptedIds: arrayRemove(memberUid),
    pendingIds: arrayRemove(memberUid),
  };
  if (Array.isArray(listSnap.data()?.outOfDrawIds)) {
    patch.outOfDrawIds = arrayRemove(memberUid);
  }
  const batch = writeBatch(db);
  batch.update(doc(db, "lists", listId, "members", memberUid), { status: "removed" });
  batch.update(listRef, patch);
  batch.update(doc(db, "users", memberUid, "memberships", listId), {
    status: "removed",
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function addWish(listId: string, uid: string, title: string, note: string) {
  const cleanTitle = title.trim();
  const cleanNote = note.trim();
  if (cleanTitle.length < 2) throw new Error("Le souhait est un peu court.");
  const { db } = getFirebase();
  const wishRef = doc(collection(db, "lists", listId, "members", uid, "wishes"));
  await setDoc(wishRef, {
    title: cleanTitle,
    note: cleanNote,
    createdAt: serverTimestamp(),
  });
}

export async function removeWish(listId: string, uid: string, wishId: string) {
  const { db } = getFirebase();
  await deleteDoc(doc(db, "lists", listId, "members", uid, "wishes", wishId));
}
