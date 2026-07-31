"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { MatchCard } from "@/components/MatchCard";
import { MatchCardSkeleton } from "@/components/MatchCardSkeleton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getSocket } from "@/lib/socket";

const sports = [
  { id: "cricket", label: "Cricket", icon: "🏏" },
  { id: "football", label: "Football", icon: "⚽" },
  { id: "basketball", label: "Basketball", icon: "🏀" },
  { id: "hockey", label: "Hockey", icon: "🏑" },
];

const formats = ["all", "live", "T20", "ODI", "Test"];

export default function Home() {
  const { data: session, status } = useSession();
  const [view, setView] = useState<"browse" | "following">("browse");
  const [sport, setSport] = useState("cricket");
  const [format, setFormat] = useState("all");
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url =
      view === "following"
        ? "/api/matches/following"
        : `/api/matches?${new URLSearchParams({ sport, format }).toString()}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setMatches(data.matches || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sport, format, view]);

  useEffect(() => {
    const socket = getSocket();
    const refetch = () => {
      const url =
        view === "following"
          ? "/api/matches/following"
          : `/api/matches?${new URLSearchParams({ sport, format }).toString()}`;
      fetch(url)
        .then((res) => res.json())
        .then((data) => setMatches(data.matches || []))
        .catch(() => {});
    };
    socket.on("match-updated", refetch);
    return () => {
      socket.off("match-updated", refetch);
    };
  }, [sport, format, view]);

  return (
    <main className="max-w-5xl mx-auto w-full">
      <header
        className="flex items-center justify-between px-5 py-4 border-b sticky top-0 z-10"
        style={{ borderColor: "var(--border-color)", background: "var(--bg-header)" }}
      >
        <span className="flex items-center gap-2 font-medium">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            <path d="M2 12h20" />
          </svg>
          livescore
        </span>
        <div className="flex items-center gap-3">
          {status === "authenticated" ? (
            <>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                {session.user?.name}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-xs px-3 py-1.5 rounded-full border"
                style={{ borderColor: "var(--border-color)" }}
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="text-xs px-3 py-1.5 rounded-full border"
              style={{ borderColor: "var(--border-color)" }}
            >
              Log in
            </Link>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="flex gap-2 px-5 pt-4">
        <button
          onClick={() => {
            if (status !== "authenticated") {
              window.location.href = "/login";
              return;
            }
            setView("browse");
          }}
          className="text-xs px-3 py-1.5 rounded-full border font-medium transition-colors"
          style={{
            borderColor: view === "browse" ? "var(--accent-blue)" : "var(--border-color)",
            background: view === "browse" ? "var(--active-pill-bg)" : "transparent",
            color: view === "browse" ? "var(--active-pill-text)" : "var(--text-muted)",
          }}
        >
          All matches
        </button>
        <button
          onClick={() => {
            if (status !== "authenticated") {
              window.location.href = "/login";
              return;
            }
            setView("following");
          }}
          className="text-xs px-3 py-1.5 rounded-full border font-medium transition-colors"
          style={{
            borderColor: view === "following" ? "var(--accent-blue)" : "var(--border-color)",
            background: view === "following" ? "var(--active-pill-bg)" : "transparent",
            color: view === "following" ? "var(--active-pill-text)" : "var(--text-muted)",
          }}
        >
          Following
        </button>
      </div>

      {view === "browse" && (
        <div className="flex gap-2 px-5 pt-4 overflow-x-auto">
        {sports.map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setSport(s.id);
              setFormat("all");
            }}
            className="text-xs px-3 py-1.5 rounded-full border whitespace-nowrap"
            style={{
              borderColor: sport === s.id ? "var(--accent-blue)" : "var(--border-color)",
              background: sport === s.id ? "var(--active-pill-bg)" : "transparent",
              color: sport === s.id ? "var(--active-pill-text)" : "var(--text-muted)",
            }}
          >
            {s.icon} {s.label}
          </button>
        ))}
        </div>
      )}

      {view === "browse" && sport === "cricket" && (
        <div className="flex gap-2 px-5 pt-2 overflow-x-auto">
          {formats.map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className="text-xs px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors"
              style={{
                borderColor: format === f ? "var(--accent-blue)" : "var(--border-color)",
                background: format === f ? "var(--active-pill-bg)" : "transparent",
                color: format === f ? "var(--active-pill-text)" : "var(--text-muted)",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => <MatchCardSkeleton key={i} />)}
        {!loading && matches.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p style={{ color: "var(--text-muted)" }}>
              {view === "following"
                ? "You haven't followed any matches yet. Open a match and tap \"Follow match\"."
                : "No matches in this category right now."}
            </p>
          </div>
        )}
        {matches.map((m: any) => (
          <MatchCard key={m._id} match={m} />
        ))}
      </div>
    </main>
  );
}