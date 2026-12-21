import Link from "next/link";
import { Empty, Flash, ListHead } from "@/components/admin-ui";
import { FilterForm, Pagination, SearchBox, Sel, SortTh } from "@/components/admin-list";
import { paging, one, type SP } from "@/lib/admin-list";
import { listSimple } from "@/lib/admin-queries";

type Cfg = {
  kind: "news" | "events" | "jobs";
  base: string;
  exportKind: string;
  title: string;
  sub: string;
  cta: string;
  typeLabel: string;
  dateLabel: string;
  dateSort: string;
  whenOptions?: [string, string][];
  cols: { head: string; sort?: string; cell: (r: Record<string, string>) => React.ReactNode }[];
  primary: (r: Record<string, string>) => string;
};

export async function SimpleAdminList({ sp, cfg }: { sp: SP; cfg: Cfg }) {
  const pg = paging(sp);
  const { rows, total, types, sort, dir } = await listSimple(cfg.kind, sp, pg);
  const th = { base: cfg.base, sp, sort, dir };
  return (
    <>
      <ListHead title={cfg.title} sub={cfg.sub} href={`${cfg.base}/new`} cta={cfg.cta} />
      <Flash msg={sp.msg} />
      <FilterForm base={cfg.base} sp={sp} exportKind={cfg.exportKind}>
        <SearchBox value={one(sp.q)} placeholder="Search title or text…" />
        <Sel name="type" label={cfg.typeLabel} value={one(sp.type)} options={types} />
        {cfg.whenOptions && <Sel name="when" label="Status" value={one(sp.when)} options={cfg.whenOptions} />}
      </FilterForm>
      {rows.length === 0 ? <Empty>Nothing matches these filters.</Empty> : (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[36rem] text-[0.8125rem]">
            <thead className="border-b border-line bg-odaa-50">
              <tr>
                <SortTh {...th} col="title">Title</SortTh>
                {cfg.cols.map((c) => c.sort ? <SortTh key={c.head} {...th} col={c.sort}>{c.head}</SortTh> : (
                  <th key={c.head} scope="col" className="px-3 py-2 text-left text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{c.head}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-odaa-50/60">
                  <td className="px-3 py-2"><Link href={`${cfg.base}/${r.id}`} className="font-bold text-odaa-900 hover:text-odaa-600">{r.title}</Link><span className="block text-xs text-muted">{cfg.primary(r)}</span></td>
                  {cfg.cols.map((c) => <td key={c.head} className="whitespace-nowrap px-3 py-2">{c.cell(r)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination base={cfg.base} sp={sp} total={total} page={pg.page} size={pg.size} />
    </>
  );
}
