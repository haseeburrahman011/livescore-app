// Run this once to fill the database with sample matches so the home page
// has something to show. Usage: node scripts/seed.js
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config({ path: ".env.local" });
const mongoose = require("mongoose");

const MatchSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const Match = mongoose.models.Match || mongoose.model("Match", MatchSchema);

const sampleMatches = [
  {
    sport: "cricket",
    format: "T20",
    status: "live",
    teamA: { name: "Pakistan", shortName: "PK", score: "145/3" },
    teamB: { name: "India", shortName: "IND", score: "-" },
    tournament: "Asia Cup",
    venue: "Dubai International Stadium",
    currentTime: "16.2 overs",
    startTime: new Date(),
    strikerIndex: 3,
    nonStrikerIndex: 4,
    battingCard: [
      { name: "Fakhar Zaman", runs: 28, balls: 19, out: true, howOut: "caught" },
      { name: "Babar Azam", runs: 52, balls: 34, out: true, howOut: "bowled" },
      { name: "Mohammad Rizwan", runs: 12, balls: 10, out: true, howOut: "run out" },
      { name: "Iftikhar Ahmed", runs: 41, balls: 28, out: false, howOut: "" },
      { name: "Shadab Khan", runs: 8, balls: 6, out: false, howOut: "" },
      { name: "Asif Ali", runs: 0, balls: 0, out: false, howOut: "" },
    ],
    events: [
      { time: "16.2", label: "SIX!", text: "Babar Azam clears long-on with ease", createdAt: new Date() },
    ],
  },
  {
    sport: "cricket",
    format: "ODI",
    status: "finished",
    teamA: { name: "Australia", shortName: "AUS", score: "287" },
    teamB: { name: "England", shortName: "ENG", score: "276" },
    tournament: "ODI Series",
    venue: "MCG",
    currentTime: "",
    resultText: "Australia won by 11 runs",
    startTime: new Date(Date.now() - 86400000),
    events: [],
  },
  {
    sport: "cricket",
    format: "Test",
    status: "live",
    teamA: { name: "South Africa", shortName: "SA", score: "312/6" },
    teamB: { name: "New Zealand", shortName: "NZ", score: "-" },
    tournament: "2nd Test",
    venue: "Cape Town",
    currentTime: "Day 3",
    startTime: new Date(),
    strikerIndex: 6,
    nonStrikerIndex: 7,
    battingCard: [
      { name: "Dean Elgar", runs: 45, balls: 88, out: true, howOut: "caught" },
      { name: "Aiden Markram", runs: 62, balls: 101, out: true, howOut: "bowled" },
      { name: "Temba Bavuma", runs: 30, balls: 64, out: true, howOut: "lbw" },
      { name: "Rassie van der Dussen", runs: 55, balls: 92, out: true, howOut: "caught" },
      { name: "Kyle Verreynne", runs: 40, balls: 70, out: true, howOut: "run out" },
      { name: "Wiaan Mulder", runs: 20, balls: 35, out: true, howOut: "bowled" },
      { name: "Marco Jansen", runs: 35, balls: 40, out: false, howOut: "" },
      { name: "Keshav Maharaj", runs: 15, balls: 22, out: false, howOut: "" },
    ],
    events: [],
  },
  {
    sport: "football",
    format: null,
    status: "live",
    teamA: { name: "Real Madrid", shortName: "RM", score: "2" },
    teamB: { name: "Barcelona", shortName: "BA", score: "1" },
    tournament: "La Liga — El Clasico",
    venue: "Santiago Bernabeu",
    currentTime: "67'",
    startTime: new Date(),
    events: [],
  },
  {
    sport: "football",
    format: null,
    status: "finished",
    teamA: { name: "Man City", shortName: "MC", score: "3" },
    teamB: { name: "Liverpool", shortName: "LIV", score: "3" },
    tournament: "Premier League",
    venue: "Etihad Stadium",
    currentTime: "",
    resultText: "Match drawn",
    startTime: new Date(Date.now() - 172800000),
    events: [],
  },
  {
    sport: "basketball",
    format: null,
    status: "live",
    teamA: { name: "Lakers", shortName: "LAL", score: "88" },
    teamB: { name: "Celtics", shortName: "BOS", score: "91" },
    tournament: "NBA",
    venue: "Crypto.com Arena",
    currentTime: "Q3",
    startTime: new Date(),
    events: [],
  },
  {
    sport: "hockey",
    format: null,
    status: "finished",
    teamA: { name: "Pakistan", shortName: "PK", score: "3" },
    teamB: { name: "Netherlands", shortName: "NED", score: "2" },
    tournament: "FIH Pro League",
    venue: "National Hockey Stadium",
    currentTime: "",
    resultText: "Pakistan won by 1 goal",
    startTime: new Date(Date.now() - 259200000),
    events: [],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  await Match.deleteMany({});
  await Match.insertMany(sampleMatches);

  console.log(`Inserted ${sampleMatches.length} sample matches`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});