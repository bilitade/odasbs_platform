"use client";

import { useRef } from "react";

// Header checkbox that ticks every row checkbox with the given name inside the same form.
export function SelectAll({ name }: { name: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label="Select all rows on this page"
      className="h-4 w-4 accent-odaa-700"
      onChange={(e) => {
        const form = ref.current?.form;
        form?.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`).forEach((c) => (c.checked = e.target.checked));
      }}
    />
  );
}

// Submit button for a bulk action; asks first when the action is destructive.
export function BulkButton({ op, children, confirm, danger }: { op: string; children: React.ReactNode; confirm?: string; danger?: boolean }) {
  return (
    <button
      name="op"
      value={op}
      onClick={(e) => {
        const form = e.currentTarget.form!;
        const n = form.querySelectorAll('input[name="ids"]:checked').length;
        if (n === 0) { e.preventDefault(); window.alert("Tick at least one row first."); return; }
        if (confirm && !window.confirm(confirm.replace("{n}", String(n)))) e.preventDefault();
      }}
      className={`btn !min-h-[34px] text-sm ${danger ? "border border-oro-red/40 text-oro-red hover:bg-red-50" : "btn-secondary"}`}
    >
      {children}
    </button>
  );
}
