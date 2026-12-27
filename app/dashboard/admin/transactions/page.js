"use client";

import { useApi } from "@/lib/useApi";
import { formatDate, formatPrice } from "@/lib/format";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function TransactionsPage() {
  const { data, loading, error, reload } = useApi("/api/admin/transactions");

  if (loading) return <Loader label="Loading transactions..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const transactions = data || [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-rose-800">Transactions</h1>
      <p className="mt-1 text-sm text-gray-600">
        Payment records are created automatically from verified Stripe events and cannot be edited.
      </p>

      {transactions.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
          No transactions yet.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-rose-50 text-xs uppercase text-rose-800">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Appointment</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Currency</th>
                <th className="px-4 py-3">Stripe Session</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{t.customer?.name || "Unknown"}</p>
                    <p className="text-xs text-gray-500">{t.customer?.email}</p>
                  </td>
                  <td className="px-4 py-3">{t.service?.serviceName || "-"}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {t.appointmentDate ? `${formatDate(t.appointmentDate)}, ${t.timeSlot}` : "-"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatPrice(t.amount)}</td>
                  <td className="px-4 py-3 uppercase">{t.currency}</td>
                  <td className="px-4 py-3 font-mono text-xs" title={t.stripeSessionId}>
                    ...{String(t.stripeSessionId).slice(-12)}
                  </td>
                  <td className="px-4 py-3"><StatusBadge value={t.status} /></td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}