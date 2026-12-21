// Promote an existing account to administrator: npm run make-admin -- someone@example.com
import { getPool } from "../src/lib/pool";

const email = process.argv[2]?.toLowerCase();
if (!email || !process.env.DATABASE_URL) throw new Error("Usage: DATABASE_URL=… npm run make-admin -- <email>");
getPool()
  .query(`UPDATE "user" SET role = 'admin', status = 'approved' WHERE lower(email) = $1`, [email])
  .then((r) => { console.log(r.rowCount ? `${email} is now an admin.` : "No account with that email. Sign up first."); process.exit(r.rowCount ? 0 : 1); });
