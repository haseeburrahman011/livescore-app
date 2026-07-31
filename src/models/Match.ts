import mongoose, { Schema, models, model } from "mongoose";

// One entry in the live commentary / events feed for a match
const MatchEventSchema = new Schema(
  {
    time: { type: String, required: true }, // e.g. "16.2" (cricket over) or "67'" (football minute)
    label: { type: String }, // e.g. "SIX!", "GOAL!", "WICKET!"
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const BatsmanSchema = new Schema(
  {
    name: { type: String, required: true },
    runs: { type: Number, default: 0 },
    balls: { type: Number, default: 0 },
    out: { type: Boolean, default: false },
    howOut: { type: String, default: "" }, // e.g. "bowled", "caught", "not out"
  },
  { _id: false }
);

const TeamScoreSchema = new Schema(
  {
    name: { type: String, required: true },
    shortName: { type: String, required: true }, // e.g. "PK", "IND"
    score: { type: String, default: "-" }, // stored as string: "145/3", "2", "88"
  },
  { _id: false }
);

const MatchSchema = new Schema(
  {
    sport: {
      type: String,
      enum: ["cricket", "football", "basketball", "hockey"],
      required: true,
    },
    format: {
      type: String,
      enum: ["T20", "ODI", "Test", null],
      default: null, // only relevant for cricket
    },
    status: {
      type: String,
      enum: ["upcoming", "live", "finished"],
      default: "upcoming",
    },
    teamA: { type: TeamScoreSchema, required: true },
    teamB: { type: TeamScoreSchema, required: true },
    tournament: { type: String, required: true },
    venue: { type: String },
    currentTime: { type: String, default: "" }, // "16.2 overs", "67'", "Q3"
    resultText: { type: String, default: "" }, // "Pakistan won by 16 runs"
    startTime: { type: Date, required: true },
    events: { type: [MatchEventSchema], default: [] },

    // Cricket-specific: the current batting team's lineup and who's on strike
    battingCard: { type: [BatsmanSchema], default: [] },
    strikerIndex: { type: Number, default: 0 },
    nonStrikerIndex: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export type MatchDocument = mongoose.InferSchemaType<typeof MatchSchema>;

export const Match = models.Match || model("Match", MatchSchema);