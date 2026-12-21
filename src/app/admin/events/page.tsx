import { SimpleAdminList } from "@/components/simple-admin-list";

export const metadata = { title: "Events" };

export default async function EventsAdmin({ searchParams }: PageProps<"/admin/events">) {
  return SimpleAdminList({
    sp: await searchParams,
    cfg: {
      kind: "events", base: "/admin/events", exportKind: "events", title: "Events", cta: "Add an event", typeLabel: "Type",
      sub: "Upcoming events are shown first on the Events page.", dateLabel: "Date", dateSort: "date",
      whenOptions: [["upcoming", "Upcoming"], ["past", "Past"]],
      cols: [
        { head: "Type", sort: "kind", cell: (r) => <span className="badge">{r.kind}</span> },
        { head: "Date", sort: "date", cell: (r) => <span className="text-muted">{r.d}</span> },
      ],
      primary: (r) => r.location,
    },
  });
}
