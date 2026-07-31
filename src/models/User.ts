import mongoose, { Schema, models, model } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // hashed with bcrypt

    // matches/teams the user follows for live updates
    subscribedMatches: [{ type: Schema.Types.ObjectId, ref: "Match" }],
    subscribedTeams: [{ type: String }], // team short names, e.g. ["PK", "IND"]
  },
  { timestamps: true }
);

export type UserDocument = mongoose.InferSchemaType<typeof UserSchema>;

export const User = models.User || model("User", UserSchema);
