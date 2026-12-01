"use client";

import { collection, doc, getDoc, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { appError } from "@/lib/errors";
import { getFirebase } from "@/lib/firebase";
import { asList, asMember, asRequest, asWish, asWishAccess } from "@/lib/parse";
import type { JoinRequest, ListData, Member, Wish, WishAccess } from "@/lib/types";

export function useListId() {
  const params = useSearchParams();
  return params.get("id") ?? "";
}

export function useList(listId: string) {
  const { user } = useAuth();
  const [list, setList] = useState<ListData | null>(null);
  const [me, setMe] = useState<Member | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [result, setResult] = useState<{ receiverUid: string } | null>(null);
  const [inbox, setInbox] = useState<WishAccess | null>(null);
  const [theirAccess, setTheirAccess] = useState<WishAccess | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user || !listId) return;
    const { db } = getFirebase();
    let listReady = false;
    let meReady = false;
    const finish = () => {
      if (listReady && meReady) setReady(true);
    };

    const unsubList = onSnapshot(
      doc(db, "lists", listId),
      (snap) => {
        listReady = true;
        if (!snap.exists()) {
          setList(null);
          setError("Cette liste est introuvable.");
        } else {
          setList(asList(snap.data()));
        }
        finish();
      },
      (caught) => {
        listReady = true;
        const code = typeof caught === "object" && caught && "code" in caught ? String(caught.code) : "";
        setError(
          code === "permission-denied"
            ? "Cette liste est introuvable, ou tu n’y as pas accès."
            : appError(caught, "Impossible de lire la liste."),
        );
        finish();
      },
    );

    const unsubMe = onSnapshot(
      doc(db, "lists", listId, "members", user.uid),
      (snap) => {
        meReady = true;
        setMe(snap.exists() ? asMember(user.uid, snap.data()) : null);
        finish();
      },
      () => {
        meReady = true;
        finish();
      },
    );

    return () => {
      unsubList();
      unsubMe();
    };
  }, [user, listId]);

  const accepted = me?.status === "accepted";
  const isOwner = Boolean(user && list && list.ownerId === user.uid);
  const listName = list?.name ?? "";

  useEffect(() => {
    if (!user || !accepted) return;
    const { db } = getFirebase();
    return onSnapshot(
      query(collection(db, "lists", listId, "members"), where("status", "==", "accepted")),
      (snap) => {
        setMembers(snap.docs.map((item) => asMember(item.id, item.data())));
      },
      (caught) => setError(appError(caught, "Impossible de lire les participants.")),
    );
  }, [user, accepted, listId]);

  useEffect(() => {
    if (!user || !isOwner) return;
    const { db } = getFirebase();
    return onSnapshot(
      collection(db, "lists", listId, "requests"),
      (snap) => {
        setRequests(snap.docs.map((item) => asRequest(item.id, item.data())));
      },
      (caught) => setError(appError(caught, "Impossible de lire les demandes.")),
    );
  }, [user, isOwner, listId]);

  useEffect(() => {
    if (!user || !accepted) return;
    const { db } = getFirebase();
    return onSnapshot(doc(db, "lists", listId, "results", user.uid), (snap) => {
      const receiverUid = snap.exists() ? String(snap.data().receiverUid ?? "") : "";
      setResult(receiverUid ? { receiverUid } : null);
    });
  }, [user, accepted, listId]);

  useEffect(() => {
    if (!user || !accepted) return;
    const { db } = getFirebase();
    return onSnapshot(doc(db, "lists", listId, "inbox", user.uid), (snap) => {
      setInbox(snap.exists() ? asWishAccess(snap.data().wishAccess) : null);
    });
  }, [user, accepted, listId]);

  useEffect(() => {
    if (!user || !result?.receiverUid) return;
    const { db } = getFirebase();
    return onSnapshot(doc(db, "lists", listId, "inbox", result.receiverUid), (snap) => {
      setTheirAccess(snap.exists() ? asWishAccess(snap.data().wishAccess) : null);
    });
  }, [user, result?.receiverUid, listId]);

  useEffect(() => {
    if (!user || !listName) return;
    let cancelled = false;
    const { db } = getFirebase();
    const membershipRef = doc(db, "users", user.uid, "memberships", listId);
    getDoc(membershipRef)
      .then((snap) => {
        if (cancelled || !snap.exists() || snap.data().name === listName) return;
        return updateDoc(membershipRef, { name: listName, updatedAt: serverTimestamp() });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user, listName, listId]);

  return {
    list,
    me,
    members,
    requests,
    result,
    inbox,
    theirAccess,
    error,
    ready,
    accepted,
    isOwner,
  };
}

export function useWishes(listId: string, memberUid: string | null, enabled: boolean) {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scope = `${listId}:${memberUid ?? ""}`;

  useEffect(() => {
    if (!memberUid || !enabled) return;
    const { db } = getFirebase();
    return onSnapshot(
      collection(db, "lists", listId, "members", memberUid, "wishes"),
      (snap) => {
        const next = snap.docs.map((item) => asWish(item.id, item.data()));
        next.sort((a, b) => a.createdAt - b.createdAt);
        setWishes(next);
        setLoadedFor(scope);
        setError(null);
      },
      (caught) => setError(appError(caught, "Ces souhaits ne sont pas visibles.")),
    );
  }, [listId, memberUid, enabled, scope]);

  return { wishes, error, loaded: enabled && loadedFor === scope };
}
