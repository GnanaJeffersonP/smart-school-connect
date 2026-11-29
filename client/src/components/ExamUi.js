/* Tailwind class strings reused across the exam pages.
   Keeping them here avoids repeating the same long class lists.
   Tailwind still finds them because they are written out in full. */
export const ui = {
  page: "min-h-screen bg-slate-100 p-4 text-[#10213f] sm:p-6",
  h1: "text-3xl font-bold",
  sub: "mt-1 text-sm text-slate-500",
  muted: "text-sm text-slate-500",

  card: "rounded-2xl bg-white p-4 shadow-sm print:border print:shadow-none sm:p-5",
  cardTitle: "mb-3 text-lg font-bold",
  row: "flex flex-wrap items-center justify-between gap-3",
  grid2: "grid items-start gap-4 lg:grid-cols-2",
  stats: "grid grid-cols-2 gap-3.5 lg:grid-cols-4",
  two: "grid grid-cols-2 gap-3",

  tabs: "mb-4 flex flex-wrap gap-2.5 print:hidden",
  tab: (on) =>
    `rounded-xl px-5 py-2.5 font-semibold transition-colors ${on ? "bg-[#f5c64a]" : "bg-slate-200 hover:bg-slate-300"}`,

  table: "w-full border-collapse text-sm",
  th: "whitespace-nowrap bg-slate-100 px-2 py-2.5 text-left font-semibold text-slate-500",
  td: "border-t border-slate-100 px-2 py-2.5",

  btn: "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50",
  btnGold:
    "rounded-lg border border-[#f5c64a] bg-[#f5c64a] px-4 py-2 text-sm font-bold hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50",
  btnDanger: "rounded-lg border border-red-200 bg-white px-3 py-1 text-sm text-red-700 hover:bg-red-50",

  input:
    "rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-[#f5c64a] focus:outline-none focus:ring-2 focus:ring-[#f5c64a]/60",
  label: "flex flex-col gap-1.5 text-sm",
  err: "text-sm text-red-700",
  ok: "text-sm text-green-700",

  overlay: "fixed inset-0 z-50 grid place-items-center bg-slate-900/55 p-4",
  modal: "flex w-full max-w-md flex-col gap-3 rounded-2xl bg-white p-5 text-[#10213f] shadow-xl",
};
