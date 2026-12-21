import { SimpleAdminList } from "@/components/simple-admin-list";

export const metadata = { title: "Opportunities" };

export default async function OpportunitiesAdmin({ searchParams }: PageProps<"/admin/opportunities">) {
  return SimpleAdminList({
    sp: await searchParams,
    cfg: {
      kind: "jobs", base: "/admin/opportunities", exportKind: "opportunities", title: "Opportunities", cta: "Add an opportunity", typeLabel: "Type",
      sub: "Jobs, scholarships, internships and programmes shared with alumni.", dateLabel: "Deadline", dateSort: "deadline",
      whenOptions: [["open", "Open"], ["closed", "Closed"]],
      cols: [
        { head: "Type", sort: "type", cell: (r) => <span className="badge">{r.type}</span> },
        { head: "Deadline", sort: "deadline", cell: (r) => <span className="text-muted">{r.d ?? "None"}</span> },
      ],
      primary: (r) => `${r.company} · ${r.location}`,
    },
  });
}
