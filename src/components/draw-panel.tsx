"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { useAuth } from "@/components/auth-provider";
import { RequireUser } from "@/components/guards";
import { GiftBox } from "@/components/icons";
import { ListNav } from "@/components/list-nav";
import { SecretCard } from "@/components/secret-card";
import { Button, Card, LoadingScreen, Notice } from "@/components/ui";
import { useAsyncAction } from "@/hooks/use-async";
import { useList, useListId } from "@/hooks/use-list";
import { drawPerson } from "@/lib/actions";
import { listHref } from "@/lib/paths";
import { delay, displayName } from "@/lib/format";

const BURST = [
  { x: "-70px", y: "-46px", color: "#f0d78c" },
  { x: "74px", y: "-40px", color: "#fff" },
  { x: "-84px", y: "10px", color: "#c81e3a" },
  { x: "86px", y: "16px", color: "#f0d78c" },
  { x: "-20px", y: "-78px", color: "#fff" },
  { x: "24px", y: "-76px", color: "#2f9d62" },
];

export function DrawPanel() {
  return (
    <RequireUser>
      <DrawBody />
    </RequireUser>
  );
}

function DrawBody() {
  const listId = useListId();
  const { user } = useAuth();
  const data = useList(listId);
  const [shaking, setShaking] = useState(false);
  const [shownId, setShownId] = useState<string | null>(null);
  const action = useAsyncAction();

  if (!data.ready) return <LoadingScreen label="On secoue les cadeaux…" />;
  if (!data.list || !data.me || !user || !data.accepted) {
    return (
      <div className="grid gap-4 py-6 pb-28">
        <Notice>Le tirage s’ouvre une fois que tu es accepté dans la liste.</Notice>
        <ListNav listId={listId} />
      </div>
    );
  }

  const list = data.list;
  const visibleId = shaking ? null : (shownId ?? data.result?.receiverUid ?? null);
  const receiver = visibleId ? data.members.find((member) => member.id === visibleId) ?? null : null;
  const excluded = list.outOfDrawIds.includes(user.uid);
  const mine = !excluded && list.currentTurnUid === user.uid;
  const already = Boolean(data.result) || list.drawnGiverIds.includes(user.uid);
  const current = data.members.find((member) => member.id === list.currentTurnUid);
  const needsName = data.me.firstName.trim().length < 2;

  return (
    <div className="grid gap-4 py-4 pb-28">
      <header>
        <p className="text-sm font-extrabold text-gold">Le chapeau</p>
        <h1 className="font-display text-4xl">Tirage</h1>
      </header>

      <Card className="relative grid justify-items-center gap-3 overflow-hidden py-6 text-center">
        <GiftBox shaking={shaking} open={Boolean(visibleId)} />
        {visibleId
          ? BURST.map((spark, index) => (
              <span
                key={index}
                className="burst"
                style={
                  {
                    left: "50%",
                    top: "42%",
                    background: spark.color,
                    "--bx": spark.x,
                    "--by": spark.y,
                  } as CSSProperties
                }
              />
            ))
          : null}
        {receiver ? (
          <div className="rise">
            <p className="text-sm font-extrabold text-gold">C’est pour</p>
            <p className="font-display text-4xl">{displayName(receiver)}</p>
          </div>
        ) : (
          <p className="max-w-xs text-cream/75">
            {shaking ? "Le papier bruisse…" : "Un seul nom sortira du chapeau, et personne ne sera tiré deux fois."}
          </p>
        )}
      </Card>

      {excluded ? (
        <Notice>Tu restes dans la liste, mais tu ne tires personne et personne ne te tire. L’organisateur peut te remettre dans le tirage.</Notice>
      ) : null}

      {!already && mine && needsName ? (
        <Notice>
          Ajoute ton prénom dans{" "}
          <Link href={listHref(listId, "profil")} className="font-extrabold text-gold">
            ton profil
          </Link>{" "}
          avant de tirer.
        </Notice>
      ) : null}

      {!list.closed && !already && mine && !needsName ? (
          <Button
          pending={action.pending || shaking}
          onClick={() => {
            void action.run(async () => {
              setShaking(true);
              try {
                const started = Date.now();
                const picked = await drawPerson(listId, user.uid);
                const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                if (!reduced) await delay(Math.max(0, 1600 - (Date.now() - started)));
                setShownId(picked);
                if (typeof navigator.vibrate === "function") navigator.vibrate(40);
              } finally {
                setShaking(false);
              }
            });
          }}
        >
          Tirer au sort
        </Button>
      ) : null}

      {list.closed ? <Notice>Cette liste est fermée.</Notice> : null}
      {!list.closed && !mine && !already && list.drawOpen && current ? <p>C’est au tour de {displayName(current)}.</p> : null}
      {!list.closed && !list.drawOpen && !already ? <p>Le tirage n’est pas ouvert. L’organisateur choisit le moment.</p> : null}
      {!list.closed && list.drawOpen && !mine && !already && !current ? <p>L’organisateur n’a pas encore passé la main.</p> : null}

      {action.error ? <Notice tone="error">{action.error}</Notice> : null}

      {receiver ? (
        <SecretCard listId={listId} member={receiver} access={data.theirAccess} showTree showIdentity={false} />
      ) : null}

      <ListNav listId={listId} />
    </div>
  );
}
