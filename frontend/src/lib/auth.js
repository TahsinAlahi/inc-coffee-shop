import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db(process.env.DB_NAME);

export const auth = betterAuth({
 database: mongodbAdapter(db, { client, usePlural: true }),
 emailAndPassword: { enabled: true },
 user: {
  additionalFields: {
   role: {
    type: "string",
    defaultValue: "user",
    input: true,
    enum: ["user", "barista", "admin"],
    // Signup may only choose customer or barista; admin is granted by an admin.
    transform: {
     input: (value) => (value === "barista" ? "barista" : "user"),
    },
   },
  },
 },
 plugins: [nextCookies()],
 trustedOrigins: [process.env.BETTER_AUTH_URL],
});
