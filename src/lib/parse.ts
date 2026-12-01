import type { DocumentData } from "firebase/firestore";
import type { JoinRequest, ListData, Member, MemberStatus, Membership, Wish, WishAccess } from "@/lib/types";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function texts(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function statusOf(value: unknown): MemberStatus {
  if (value === "accepted" || value === "rejected" || value === "pending" || value === "removed" || value === "left") return value;
  return "pending";
}

function millis(value: unknown) {
  if (value && typeof value === "object" && "toMillis" in value && typeof value.toMillis === "function") {
    return Number(value.toMillis());
  }
  return 0;
}

export function asList(data: DocumentData | undefined): ListData {
  return {
    name: text(data?.name),
    code: text(data?.code),
    ownerId: text(data?.ownerId),
    budget: typeof data?.budget === "number" ? data.budget : 0,
    drawOpen: data?.drawOpen === true,
    currentTurnUid: typeof data?.currentTurnUid === "string" ? data.currentTurnUid : null,
    acceptedIds: texts(data?.acceptedIds),
    pendingIds: texts(data?.pendingIds),
    drawnGiverIds: texts(data?.drawnGiverIds),
    outOfDrawIds: texts(data?.outOfDrawIds),
    closed: data?.closed === true,
    announcement: text(data?.announcement),
  };
}

export function participantsOf(list: { acceptedIds: string[]; outOfDrawIds: string[] }) {
  const excluded = new Set(list.outOfDrawIds);
  return list.acceptedIds.filter((id) => !excluded.has(id));
}

export function asMember(id: string, data: DocumentData | undefined): Member {
  return {
    id,
    status: statusOf(data?.status),
    firstName: text(data?.firstName),
    lastName: text(data?.lastName),
    photoURL: text(data?.photoURL),
  };
}

export function asMembership(id: string, data: DocumentData | undefined): Membership {
  return {
    id,
    listId: text(data?.listId) || id,
    name: text(data?.name) || "Liste sans nom",
    code: text(data?.code),
    status: statusOf(data?.status),
    role: data?.role === "owner" ? "owner" : "member",
  };
}

export function asWish(id: string, data: DocumentData | undefined): Wish {
  return {
    id,
    title: text(data?.title),
    note: text(data?.note),
    createdAt: millis(data?.createdAt),
  };
}

export function asRequest(id: string, data: DocumentData | undefined): JoinRequest {
  return { id, email: text(data?.email) };
}

export function asWishAccess(value: unknown): WishAccess | null {
  if (value === "pending" || value === "accepted" || value === "denied") return value;
  return null;
}

export function asTaken(data: DocumentData | undefined) {
  return texts(data?.taken);
}
