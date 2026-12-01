export type MemberStatus = "pending" | "accepted" | "rejected" | "removed" | "left";
export type WishAccess = "pending" | "accepted" | "denied";
export type MemberRole = "owner" | "member";

export type ListData = {
  name: string;
  code: string;
  ownerId: string;
  budget: number;
  drawOpen: boolean;
  currentTurnUid: string | null;
  acceptedIds: string[];
  pendingIds: string[];
  drawnGiverIds: string[];
  outOfDrawIds: string[];
  closed: boolean;
  announcement: string;
};

export type Member = {
  id: string;
  status: MemberStatus;
  firstName: string;
  lastName: string;
  photoURL: string;
};

export type Membership = {
  id: string;
  listId: string;
  name: string;
  code: string;
  status: MemberStatus;
  role: MemberRole;
};

export type Wish = {
  id: string;
  title: string;
  note: string;
  createdAt: number;
};

export type JoinRequest = {
  id: string;
  email: string;
};

export const MAX_WISHES = 8;
export const MAX_BUDGET = 10000;
export const MAX_ANNOUNCEMENT = 400;
