import { seedDatabase } from "../src/lib/seed-db";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL not set");
seedDatabase().then(
  (r) => { console.log("Seeded", r); process.exit(0); },
  (e) => { console.error(e); process.exit(1); },
);
