import { useState } from "react";
import { CalendarClock, CircleDollarSign, Download, History, Receipt, ShieldAlert, Wallet } from "lucide-react";
import { useParentData } from "./shared/parentContext";
import {
  DemoBanner, EmptyState, ErrorState, GlassCard, PageHeader, PageShell, Pill, ProgressBar, SectionHeader, Skeleton, StatTile, formatDate, formatMoney,
  type Tone,
} from "../../common/ParentUi";
import type { FeeItem, FeePayment } from "./shared/parentTypes";

const itemStatus = (item: FeeItem): { label: string; tone: Tone } => {
  if (item.paid >= item.amount) return { label: "Paid", tone: "green" };
  if (item.paid > 0) return { label: "Partial", tone: "amber" };
  return { label: "Pending", tone: "red" };
};

const paymentTone = (s: FeePayment["status"]): Tone => (s === "Success" ? "green" : s === "Pending" ? "amber" : "red");

export default function ParentFees() {
  const { fees, isDemo } = useParentData();
  const [showPayInfo, setShowPayInfo] = useState(false);

  const data = fees.data;
  const pending = data ? data.total - data.paid : 0;
  const percent = data && data.total ? Math.round((data.paid / data.total) * 100) : 0;
  const receipts = data ? data.payments.filter((p) => p.status === "Success") : [];

  const th = "px-3 py-2.5 text-left font-semibold text-slate-300";
  const td = "px-3 py-3";

  return (
    <PageShell>
      <PageHeader icon={Wallet} title="Fees" subtitle="Fee details, payment history and receipts" />

      {isDemo && <DemoBanner />}

      {fees.loading ? (
        <div className="grid gap-5" aria-busy="true">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-28" />)}</div>
          <Skeleton className="h-64" />
        </div>
      ) : fees.error ? (
        <ErrorState message={fees.error} onRetry={fees.reload} />
      ) : !data ? (
        <EmptyState icon={Wallet} title="No fee details" text="Fee information for this academic year isn't available yet." />
      ) : (
        <>
          {/* ---------- Summary ---------- */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile icon={CircleDollarSign} tone="sky" label="Total Annual Fee" value={formatMoney(data.total)} sub={`Academic year ${data.academicYear}`} />
            <StatTile icon={Wallet} tone="green" label="Paid Amount" value={formatMoney(data.paid)} sub={`${percent}% paid`} />
            <StatTile icon={Receipt} tone={pending > 0 ? "amber" : "green"} label="Pending Amount" value={formatMoney(pending)} sub={pending > 0 ? "Payment due" : "Fully paid"} />
            <StatTile
              icon={CalendarClock} tone="violet" label="Next Due Date"
              value={data.nextDueDate && pending > 0 ? formatDate(data.nextDueDate) : "–"}
              sub={pending > 0 ? "Pay before this date" : "Nothing due"}
            />
          </div>

          {/* ---------- Progress + pay ---------- */}
          <GlassCard>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-[220px] flex-1">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-300">Payment progress</span>
                  <b>{percent}%</b>
                </div>
                <ProgressBar value={percent} />
              </div>
              <button
                onClick={() => setShowPayInfo(true)}
                disabled={pending === 0}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#F5C76B] to-[#D4AF37] px-6 py-3 font-bold text-[#0a1a3a] shadow-lg transition hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(245,199,107,0.5)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Wallet size={18} /> Pay Pending Fees {isDemo && <span className="rounded bg-[#0a1a3a]/20 px-1.5 text-xs">DEMO</span>}
              </button>
            </div>
          </GlassCard>

          <div className="grid gap-5 xl:grid-cols-2">
            {/* ---------- Breakdown ---------- */}
            <GlassCard>
              <SectionHeader icon={CircleDollarSign} title="Fee Breakdown" />
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[420px] border-collapse text-sm">
                  <thead className="bg-white/[0.06]">
                    <tr><th className={th}>Fee head</th><th className={`${th} text-right`}>Amount</th><th className={`${th} text-right`}>Paid</th><th className={`${th} text-center`}>Status</th></tr>
                  </thead>
                  <tbody>
                    {data.breakdown.map((item) => {
                      const s = itemStatus(item);
                      return (
                        <tr key={item.id} className="border-t border-white/10">
                          <td className={td}>{item.label}</td>
                          <td className={`${td} text-right`}>{formatMoney(item.amount)}</td>
                          <td className={`${td} text-right`}>{formatMoney(item.paid)}</td>
                          <td className={`${td} text-center`}><Pill tone={s.tone}>{s.label}</Pill></td>
                        </tr>
                      );
                    })}
                    <tr className="border-t border-white/20 bg-white/[0.05] font-bold">
                      <td className={td}>Total</td>
                      <td className={`${td} text-right`}>{formatMoney(data.total)}</td>
                      <td className={`${td} text-right`}>{formatMoney(data.paid)}</td>
                      <td className={`${td} text-center`}><Pill tone={pending === 0 ? "green" : "amber"}>{pending === 0 ? "Paid" : "Due"}</Pill></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </GlassCard>

            {/* ---------- Payment history ---------- */}
            <GlassCard>
              <SectionHeader icon={History} title="Payment History" />
              {data.payments.length === 0 ? (
                <EmptyState icon={History} title="No payments yet" text="Your payments will be listed here." />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-white/10">
                  <table className="w-full min-w-[460px] border-collapse text-sm">
                    <thead className="bg-white/[0.06]">
                      <tr><th className={th}>Date</th><th className={th}>Description</th><th className={`${th} text-right`}>Amount</th><th className={`${th} text-center`}>Status</th></tr>
                    </thead>
                    <tbody>
                      {data.payments.map((p) => (
                        <tr key={p.id} className="border-t border-white/10">
                          <td className={`${td} whitespace-nowrap`}>{formatDate(p.date)}</td>
                          <td className={td}>
                            {p.description}
                            <span className="block text-xs text-slate-400">{p.method}</span>
                          </td>
                          <td className={`${td} text-right font-semibold`}>{formatMoney(p.amount)}</td>
                          <td className={`${td} text-center`}><Pill tone={paymentTone(p.status)}>{p.status}</Pill></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          </div>

          {/* ---------- Receipts ---------- */}
          <GlassCard>
            <SectionHeader icon={Receipt} title="Receipts" />
            {receipts.length === 0 ? (
              <EmptyState icon={Receipt} title="No receipts yet" text="A receipt appears here after a successful payment." />
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {receipts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
                    <Receipt className="shrink-0 text-[#F5C76B]" size={22} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.receiptNo}</span>
                      <span className="block truncate text-sm text-slate-400">{formatDate(p.date)} · {formatMoney(p.amount)}</span>
                    </span>
                    {p.receiptUrl ? (
                      <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg bg-[#F5C76B]/15 px-3 py-1.5 text-sm font-semibold text-[#F5C76B] hover:bg-[#F5C76B]/25">
                        <Download size={15} /> Download
                      </a>
                    ) : (
                      <span className="text-xs text-slate-500">Not available</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>
        </>
      )}

      {/* ---------- Payment explanation (no money is processed here) ---------- */}
      {showPayInfo && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#02060f]/80 p-4 backdrop-blur-sm" onClick={() => setShowPayInfo(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="pay-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-[#F5C76B]/30 bg-[#0a1a3a] p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-amber-300" size={26} />
              <h2 id="pay-title" className="font-serif text-xl font-bold">Online payment is not active yet</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              No payment is taken on this screen and nothing here is charged. Online payment will be added later with Razorpay (test mode first).
              A payment will only count as paid after your backend server has verified it with Razorpay. The browser's "success" message alone will never be trusted.
            </p>
            <p className="mt-3 text-sm text-slate-400">For now, please pay at the school office and ask for a receipt.</p>
            <button onClick={() => setShowPayInfo(false)} className="mt-5 w-full rounded-xl bg-gradient-to-b from-[#F5C76B] to-[#D4AF37] py-2.5 font-bold text-[#0a1a3a]">
              Got it
            </button>
          </div>
        </div>
      )}
    </PageShell>
  );
}
