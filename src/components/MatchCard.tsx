import Link from "next/link";

type Team = {
  name: string;
  shortName: string;
  score: string;
};

type MatchProps = {
  _id: string;
  sport: string;
  format?: string | null;
  status: "upcoming" | "live" | "finished";
  teamA: Team;
  teamB: Team;
  tournament: string;
  currentTime?: string;
  resultText?: string;
};

const sportIcons: Record<string, string> = {
  cricket: "🏏",
  football: "⚽",
  basketball: "🏀",
  hockey: "🏑",
};

export function MatchCard({ match }: { match: MatchProps }) {
  return (
    <Link
      href={`/match/${match._id}`}
      className="rounded-xl p-4 border block transition-all duration-150 hover:-translate-y-0.5"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-color)",
        boxShadow: "var(--card-shadow)",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        {match.status === "live" && (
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
        )}
        {match.status === "finished" && (
          <span
            className="text-xs px-2 py-1 rounded-full"
            style={{ color: "var(--text-muted)", background: "var(--bg-page)" }}
          >
            full time
          </span>
        )}
        {match.status === "upcoming" && (
          <span
            className="text-xs px-2 py-1 rounded-full"
            style={{ color: "var(--accent-blue)", background: "var(--accent-blue-bg)" }}
          >
            upcoming
          </span>
        )}

        {match.format && (
          <span
            className="text-[10px] px-2 py-0.5 rounded-full border"
            style={{
              color: "var(--text-muted)",
              borderColor: "var(--border-color)",
            }}
          >
            {match.format}
          </span>
        )}
      </div>

      <div className="flex justify-between items-center text-sm mt-2.5">
        <span className="flex items-center gap-1.5">
          <span className="text-base leading-none">{sportIcons[match.sport] ?? ""}</span>
          {match.teamA.name}
        </span>
        <span className="font-semibold tabular-nums">{match.teamA.score}</span>
      </div>
      <div className="flex justify-between items-center text-sm mt-2 pl-6">
        <span>{match.teamB.name}</span>
        <span className="font-semibold tabular-nums">{match.teamB.score}</span>
      </div>

      <p
        className="text-xs mt-3 pt-3 border-t"
        style={{ color: "var(--text-muted)", borderColor: "var(--border-color)" }}
      >
        {match.resultText || match.tournament}
      </p>
    </Link>
  );
}