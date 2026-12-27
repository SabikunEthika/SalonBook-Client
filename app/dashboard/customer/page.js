"use client";

import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { formatDate, formatPrice } from "@/lib/format";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";

export default function CustomerOverviewPage() {
  const statsApi = useApi("/api/appointments/my/stats");
  const appointmentsApi = useApi("/api/appointments/my");
  const loading = statsApi.loading || appointmentsApi.loading;
  const error = statsApi.error || appointmentsApi.error;

  if (loading) return <Loader label="Loading your dashboard..." />;
  if (error) {
    return (
      <ErrorBox
        message={error}
        onRetry={() => {
          statsApi.reload();
          appointmentsApi.reload();
        }}
      />
    );
  }

  const stats = statsApi.data || {};
  const appointments = appointmentsApi.data || [];
  const recentAppointments = appointments.slice(0, 5);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-rose-800">Customer Overview</h1>
          <p className="mt-1 text-sm text-gray-600">
            Keep track of your salon requests and payments in one place.
          </p>
        </div>
        <Link
          href="/services"
          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          Explore services
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Requests" value={stats.total || 0} />
        <StatCard label="Pending" value={stats.pending || 0} />
        <StatCard label="Confirmed" value={stats.confirmed || 0} />
        <StatCard label="Cancelled" value={stats.cancelled || 0} />
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-rose-800">Recent appointments</h2>
            <p className="mt-1 text-sm text-gray-600">Your latest appointment requests.</p>
          </div>
          <Link href="/dashboard/customer/appointments" className="text-sm font-semibold text-rose-700 underline">
            View all
          </Link>
        </div>

        {recentAppointments.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
            You have not requested an appointment yet.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-rose-50 text-xs uppercase text-rose-800">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentAppointments.map((appointment) => (
                  <tr key={appointment._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{appointment.service?.serviceName || "Service removed"}</p>
                      <p className="text-xs text-gray-500">{appointment.service?.category || "-"}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDate(appointment.appointmentDate)}
                      <br />
                      <span className="text-xs text-gray-500">{appointment.timeSlot}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{formatPrice(appointment.servicePrice)}</td>
                    <td className="px-4 py-3"><StatusBadge value={appointment.status} /></td>
                    <td className="px-4 py-3"><StatusBadge value={appointment.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
