import { getViewer } from "@/lib/viewer";
import { toCsv, type SP } from "@/lib/admin-list";
import { listAlumni, listMembers, listSimple } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

const yn = (b: unknown) => (b ? "Yes" : "No");
const method = (p: string[] | null) => (p ?? []).map((x) => (x === "credential" ? "Email" : x === "google" ? "Google" : x)).join(" + ");

// Admin-only CSV download of whatever the matching admin list is currently showing (all pages, same filters).
export async function GET(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const v = await getViewer();
  if (!v || v.role !== "admin") return new Response("Forbidden", { status: 403 });

  const { kind } = await params;
  const sp: SP = Object.fromEntries(new URL(req.url).searchParams);
  let headers: string[] = [];
  let rows: unknown[][] = [];

  if (kind === "alumni") {
    headers = ["ID", "Name", "Class", "Campus", "Profession", "Employer", "City", "Country", "Field", "Mentor", "Visible in directory", "Contact email", "LinkedIn", "Facebook", "Telegram", "Phone", "Linked account", "Last updated"];
    rows = (await listAlumni(sp)).rows.map((a) => [a.id, a.name, a.batch, a.school, a.profession, a.employer, a.city, a.country, a.field, yn(a.mentor), yn(a.consent), a.contact_email, a.linkedin, a.facebook, a.telegram, a.phone, a.account_email, a.updated_at]);
  } else if (kind === "members") {
    headers = ["Name", "Email", "Status", "Role", "Sign-in method", "Joined", "Class", "Campus", "Country", "City", "Profession", "Employer", "Field", "Note to committee", "Linked alumni record"];
    rows = (await listMembers(sp)).rows.map((m) => [m.name, m.email, m.status, m.role, method(m.providers), m.createdAt, m.batch, m.school, m.country, m.city, m.profession, m.employer, m.field, m.note, m.linked_name]);
  } else if (kind === "news") {
    headers = ["ID", "Title", "Slug", "Date", "Category", "Summary", "Article"];
    rows = (await listSimple("news", sp)).rows.map((n) => [n.id, n.title, n.slug, n.date, n.category, n.excerpt, n.body]);
  } else if (kind === "events") {
    headers = ["ID", "Title", "Date", "Type", "Where", "Description"];
    rows = (await listSimple("events", sp)).rows.map((e) => [e.id, e.title, e.date, e.kind, e.location, e.blurb]);
  } else if (kind === "opportunities") {
    headers = ["ID", "Title", "Organisation", "Location", "Type", "Shared by", "Deadline", "Link"];
    rows = (await listSimple("jobs", sp)).rows.map((j) => [j.id, j.title, j.company, j.location, j.type, j.posted_by, j.deadline, j.link]);
  } else {
    return new Response("Not found", { status: 404 });
  }

  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(toCsv(headers, rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="odasbs-${kind}-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
