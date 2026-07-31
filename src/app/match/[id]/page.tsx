"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getSocket } from "@/lib/socket";

type MatchEvent = {
  time: string;
  label?: string;
  text: string;
  createdAt: string;
};

type Batsman = {
  name: string;
  runs: number;
  balls: number;
  out: boolean;
  howOut: string;
};

type MatchData = {
  _id: string;
  sport: string;
  format?: string | null;
  status: "upcoming" | "live" | "finished";
  teamA: { name: string; shortName: string; score: string };
  teamB: { name: string; shortName: string; score: string };
  tournament: string;
  venue?: string;
  currentTime?: string;
  resultText?: string;
  events: MatchEvent[];
  battingCard?: Batsman[];
  strikerIndex?: number;
  nonStrikerIndex?: number;
};

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const [match, setMatch] = useState<MatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;
    fetch("/api/subscriptions")
      .then((res) => res.json())
      .then((data) => setFollowing((data.matchIds || []).includes(id)))
      .catch(() => {});
  }, [id, sessionStatus]);

  async function toggleFollow() {
    if (sessionStatus !== "authenticated") {
      router.push("/login");
      return;
    }
    setFollowLoading(true);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId: id }),
      });
      const data = await res.json();
      if (res.ok) setFollowing(data.following);
    } finally {
      setFollowLoading(false);
    }
  }

  useEffect(() => {
    fetch(`/api/matches/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setMatch(data.match || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit("join-match", id);

    socket.on(
      "match-event",
      (payload: {
        matchId: string;
        event: MatchEvent;
        teamA?: { score: string };
        teamB?: { score: string };
        currentTime?: string;
        battingCard?: Batsman[];
        strikerIndex?: number;
        nonStrikerIndex?: number;
      }) => {
        if (payload.matchId !== id) return;
        setMatch((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            events: [payload.event, ...prev.events],
            teamA: payload.teamA ? { ...prev.teamA, score: payload.teamA.score } : prev.teamA,
            teamB: payload.teamB ? { ...prev.teamB, score: payload.teamB.score } : prev.teamB,
            currentTime: payload.currentTime ?? prev.currentTime,
            battingCard: payload.battingCard ?? prev.battingCard,
            strikerIndex: payload.strikerIndex ?? prev.strikerIndex,
            nonStrikerIndex: payload.nonStrikerIndex ?? prev.nonStrikerIndex,
          };
        });
      }
    );

    return () => {
      socket.emit("leave-match", id);
      socket.off("match-event");
    };
  }, [id]);

  if (loading) {
    return <p className="p-5" style={{ color: "var(--text-muted)" }}>Loading match...</p>;
  }

  if (!match) {
    return <p className="p-5" style={{ color: "var(--text-muted)" }}>Match not found.</p>;
  }

  return (
    <main className="max-w-2xl mx-auto w-full">
      <div
        className="flex items-center gap-3 px-5 py-4 sticky top-0 z-10"
        style={{ background: "var(--bg-page)" }}
      >
        <button onClick={() => router.push("/")} className="text-sm" style={{ color: "var(--text-muted)" }}>
          ← back
        </button>
        <span className="text-sm" style={{ color: "var(--text-muted)" }}>
          {match.tournament}
        </span>
      </div>

      <div
        className="mx-5 p-4 rounded-xl border"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-color)", boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex items-center justify-between mb-3">
          {match.status === "live" ? (
            <span
              className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full"
              style={{ color: "var(--live-color)", background: "var(--live-bg)" }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{ background: "var(--live-color)", animation: "pulse-dot 1.6s infinite" }}
              />
              live {match.currentTime ? `· ${match.currentTime}` : ""}
            </span>
          ) : (
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{ color: "var(--text-muted)", background: "var(--bg-page)" }}
            >
              {match.status}
            </span>
          )}

          <button
            onClick={toggleFollow}
            disabled={followLoading}
            className="text-xs px-3 py-1.5 rounded-full border transition-colors"
            style={{
              borderColor: following ? "var(--accent-blue)" : "var(--border-color)",
              background: following ? "var(--active-pill-bg)" : "transparent",
              color: following ? "var(--active-pill-text)" : "var(--text-primary)",
            }}
          >
            {following ? "Following" : "Follow match"}
          </button>
        </div>

        <div className="flex justify-between items-center text-base mt-2">
          <span>{match.teamA.name}</span>
          <span className="font-semibold text-lg">{match.teamA.score}</span>
        </div>
        <div className="flex justify-between items-center text-base mt-2">
          <span>{match.teamB.name}</span>
          <span className="font-semibold text-lg">{match.teamB.score}</span>
        </div>

        <p className="text-xs mt-3" style={{ color: "var(--text-muted)" }}>
          {match.resultText || match.venue}
        </p>
      </div>

      {match.battingCard && match.battingCard.length > 0 && (
        <div className="px-5 py-4">
          <h2 className="text-sm font-medium mb-3">Scorecard — {match.teamA.name}</h2>
          <div
            className="rounded-xl border overflow-hidden"
            style={{ borderColor: "var(--border-color)", boxShadow: "var(--card-shadow)" }}
          >
            <div
              className="flex justify-between text-xs px-3 py-2"
              style={{ color: "var(--text-muted)", borderBottom: "1px solid var(--border-color)" }}
            >
              <span>Batsman</span>
              <span>R (B)</span>
            </div>
            {match.battingCard.map((b, idx) => {
              const isBatting = !b.out && (idx === match.strikerIndex || idx === match.nonStrikerIndex);
              return (
                <div
                  key={idx}
                  className="flex justify-between text-sm px-3 py-2"
                  style={{ borderBottom: idx < match.battingCard!.length - 1 ? "1px solid var(--border-color)" : "none" }}
                >
                  <span>
                    {b.name}
                    {isBatting && idx === match.strikerIndex && " *"}
                    <span className="block text-xs" style={{ color: "var(--text-muted)" }}>
                      {b.out ? b.howOut : isBatting ? "batting" : b.balls > 0 ? "" : "yet to bat"}
                    </span>
                  </span>
                  <span className="font-medium">
                    {b.runs} ({b.balls})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-5 py-4">
        <h2 className="text-sm font-medium mb-3">Commentary</h2>
        <div className="flex flex-col gap-3">
          {match.events.length === 0 && (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No events yet.
            </p>
          )}
          {match.events.map((e, idx) => (
            <div key={idx} className="flex gap-3">
              <span className="text-xs min-w-[36px]" style={{ color: "var(--text-muted)" }}>
                {e.time}
              </span>
              <p className="text-sm">
                {e.label && <span className="font-medium">{e.label} </span>}
                {e.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}