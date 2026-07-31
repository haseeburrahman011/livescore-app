// Standalone real-time server — deployed separately on Render.
// Handles: Socket.io connections + match simulator that pushes live updates.
// The Next.js frontend (on Vercel) connects to this server as a Socket.io client.

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const { createServer } = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");

const MONGODB_URI = process.env.MONGODB_URI;
const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

// --- MongoDB connection ---
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("Socket server connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Minimal schema mirror (kept in sync with src/models/Match.ts)
const MatchSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const Match = mongoose.models.Match || mongoose.model("Match", MatchSchema);

// --- Socket.io connection handling ---
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-match", (matchId) => {
    socket.join(`match-${matchId}`);
  });

  socket.on("leave-match", (matchId) => {
    socket.leave(`match-${matchId}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// --- Match simulator ---
const CRICKET_EVENTS = [
  { label: "FOUR!", text: "Cracking cover drive to the boundary", runs: 4 },
  { label: "SIX!", text: "Into the crowd, that's out of here", runs: 6 },
  { label: "WICKET!", text: "Big breakthrough for the bowling side", runs: 0, wicket: true },
  { label: null, text: "Dot ball, tight bowling", runs: 0 },
  { label: null, text: "Quick single taken", runs: 1 },
  { label: null, text: "Nudged for a couple of runs", runs: 2 },
];

const FOOTBALL_EVENTS = [
  { label: "GOAL!", text: "Back of the net! What a finish", goal: true },
  { label: "Chance", text: "Shot saved by the keeper", goal: false },
  { label: "Yellow card", text: "Booked for a late challenge", goal: false },
  { label: null, text: "Possession battle in midfield", goal: false },
  { label: "Corner", text: "Corner kick awarded", goal: false },
];

const WICKET_TYPES = ["bowled", "caught", "lbw", "run out", "stumped"];

function advanceCricket(match) {
  const battingCard = match.battingCard || [];
  const strikerIdx = match.strikerIndex ?? 0;
  const nonStrikerIdx = match.nonStrikerIndex ?? 1;
  const striker = battingCard[strikerIdx];

  if (!striker) {
    return { time: match.currentTime || "0.0", label: null, text: "Play continues" };
  }

  const [runsStr, wicketsStr] = (match.teamA.score.match(/-/) ? "0/0" : match.teamA.score).split("/");
  let runs = parseInt(runsStr) || 0;
  let wickets = parseInt(wicketsStr) || 0;

  const event = CRICKET_EVENTS[Math.floor(Math.random() * CRICKET_EVENTS.length)];

  striker.balls += 1;
  striker.runs += event.runs;
  runs += event.runs;

  let eventText = `${striker.name}: ${event.text}`;

  if (event.wicket) {
    striker.out = true;
    striker.howOut = WICKET_TYPES[Math.floor(Math.random() * WICKET_TYPES.length)];
    wickets += 1;
    eventText = `${striker.name} is out (${striker.howOut})`;

    const nextIdx = battingCard.findIndex((b, i) => i > strikerIdx && !b.out && b.balls === 0);
    if (nextIdx !== -1) {
      match.strikerIndex = nextIdx;
    }
  } else if (event.runs % 2 === 1) {
    match.strikerIndex = nonStrikerIdx;
    match.nonStrikerIndex = strikerIdx;
  }

  match.teamA.score = `${runs}/${wickets}`;
  match.markModified("battingCard");

  const overMatch = (match.currentTime || "0.0 overs").match(/([\d]+)\.(\d)/);
  let over = overMatch ? parseInt(overMatch[1]) : 0;
  let ball = overMatch ? parseInt(overMatch[2]) : 0;
  ball += 1;
  if (ball > 5) {
    ball = 0;
    over += 1;
    const tmp = match.strikerIndex;
    match.strikerIndex = match.nonStrikerIndex;
    match.nonStrikerIndex = tmp;
  }
  match.currentTime = `${over}.${ball} overs`;

  return {
    time: `${over}.${ball}`,
    label: event.label,
    text: eventText,
  };
}

function advanceFootball(match) {
  const minuteMatch = (match.currentTime || "1'").match(/(\d+)/);
  let minute = minuteMatch ? parseInt(minuteMatch[1]) : 1;
  minute += Math.floor(Math.random() * 3) + 1;
  match.currentTime = `${minute}'`;

  const event = FOOTBALL_EVENTS[Math.floor(Math.random() * FOOTBALL_EVENTS.length)];
  if (event.goal) {
    const scoringTeam = Math.random() > 0.5 ? "teamA" : "teamB";
    match[scoringTeam].score = String((parseInt(match[scoringTeam].score) || 0) + 1);
  }

  return {
    time: `${minute}'`,
    label: event.label,
    text: event.text,
  };
}

async function simulateTick() {
  try {
    const liveMatches = await Match.find({ status: "live" });
    if (liveMatches.length === 0) return;

    for (const match of liveMatches) {
      let newEventData;
      if (match.sport === "cricket") {
        newEventData = advanceCricket(match);
      } else if (match.sport === "football") {
        newEventData = advanceFootball(match);
      } else {
        newEventData = { time: match.currentTime || "", label: null, text: "Play continues" };
      }

     const newEvent = { ...newEventData, createdAt: new Date() };
      match.events = [newEvent, ...(match.events || [])].slice(0, 50);
      match.markModified("teamA");
      match.markModified("teamB");
      match.markModified("currentTime");
      match.markModified("strikerIndex");
      match.markModified("nonStrikerIndex");
      match.markModified("events");
      await match.save();

      io.to(`match-${match._id}`).emit("match-event", {
        matchId: match._id,
        event: newEvent,
        teamA: match.teamA,
        teamB: match.teamB,
        currentTime: match.currentTime,
        battingCard: match.battingCard,
        strikerIndex: match.strikerIndex,
        nonStrikerIndex: match.nonStrikerIndex,
      });
    }

    io.emit("match-updated", {});
  } catch (err) {
    console.error("Simulator error:", err);
  }
}

setInterval(simulateTick, 6000);

httpServer.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});