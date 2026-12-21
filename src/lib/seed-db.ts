import { resetDemo } from "./schema";
export const seedDatabase = async () => { await resetDemo(); return { ok: true }; };
