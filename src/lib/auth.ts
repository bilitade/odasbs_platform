import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { getPool } from "./pool";

export const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  database: getPool(),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128, autoSignIn: true },
  socialProviders: googleEnabled
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } }
    : {},
  account: { accountLinking: { enabled: true, trustedProviders: ["google"] } },
  session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
  rateLimit: { enabled: true, storage: "database", window: 60, max: 60 },
  user: {
    // Never writable from the client: only the server decides who is a member or an admin.
    additionalFields: {
      role: { type: "string", defaultValue: "member", input: false },
      status: { type: "string", defaultValue: "pending", input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!adminEmails.includes(user.email.toLowerCase())) return;
          // Admin addresses can only be created through a provider that has verified the email
          // (Google). Otherwise anyone could register the admin's address first.
          if (!user.emailVerified) {
            throw new APIError("FORBIDDEN", { message: "This address is reserved for an administrator. Continue with Google." });
          }
          return { data: { ...user, role: "admin", status: "approved" } };
        },
      },
    },
  },
  plugins: [nextCookies()], // keep last: lets Server Actions set cookies
});
