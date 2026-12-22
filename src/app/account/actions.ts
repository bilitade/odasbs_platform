"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPool } from "@/lib/pool";
import { requireViewer } from "@/lib/viewer";
import { isCountry } from "@/lib/countries";
import { bool, cleanEmail, cleanPhone, cleanFacebook, cleanLinkedin, cleanTelegram, int, str, validBatch, FIELDS, SCHOOLS } from "@/lib/form";

const inList = (list: readonly string[], v: string) => list.includes(v);

// An applicant tells the committee who they are so it can match them to a graduate record.
export async function submitApplication(fd: FormData) {
  const v = await requireViewer();
  const batch = int(fd, "batch");
  const school = str(fd, "school");
  const country = str(fd, "country");
  const field = str(fd, "field");
  if (!validBatch(batch) || !inList(SCHOOLS, school) || !isCountry(country) || !inList(FIELDS, field)) redirect("/account?e=application");
  await getPool().query(
    `INSERT INTO applications (user_id, batch, school, country, city, profession, employer, field, note, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, now())
     ON CONFLICT (user_id) DO UPDATE SET batch=$2, school=$3, country=$4, city=$5, profession=$6, employer=$7, field=$8, note=$9, updated_at=now()`,
    [v.id, batch, school, country, str(fd, "city", 80), str(fd, "profession", 120), str(fd, "employer", 120), field, str(fd, "note", 1000)],
  );
  // A rejected applicant who updates their details goes back into the review queue.
  if (v.status === "rejected") await getPool().query(`UPDATE "user" SET status = 'pending' WHERE id = $1 AND role <> 'admin'`, [v.id]);
  revalidatePath("/account");
  redirect("/account?saved=application");
}

// A member edits their own linked profile. Only their own record can ever be touched.
export async function updateProfile(fd: FormData) {
  const v = await requireViewer();
  if (v.status !== "approved") redirect("/account");
  const country = str(fd, "country");
  const field = str(fd, "field");
  const profession = str(fd, "profession", 120);
  const email = cleanEmail(str(fd, "contact_email", 120)), linkedin = cleanLinkedin(str(fd, "linkedin", 300)), facebook = cleanFacebook(str(fd, "facebook", 300)), telegram = cleanTelegram(str(fd, "telegram", 300)), phone = cleanPhone(str(fd, "phone", 30));
  if (!isCountry(country) || !inList(FIELDS, field) || !profession) redirect("/account?e=profile");
  if (email === null || linkedin === null || facebook === null || telegram === null || phone === null) redirect("/account?e=contact");
  await getPool().query(
    `UPDATE alumni SET profession=$2, employer=$3, city=$4, country=$5, field=$6, bio=$7, mentor=$8, consent=$9, contact_email=$10, linkedin=$11, phone=$12, facebook=$13, telegram=$14, updated_at=now()
     WHERE user_id = $1`,
    [v.id, profession, str(fd, "employer", 120), str(fd, "city", 80), country, field, str(fd, "bio", 600), bool(fd, "mentor"), bool(fd, "consent"), email, linkedin, phone, facebook, telegram],
  );
  for (const p of ["/account", "/directory", "/"]) revalidatePath(p);
  redirect("/account?saved=profile");
}
