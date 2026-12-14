"use client";

import { useApi } from "@/lib/useApi";
import { formatPrice } from "@/lib/format";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";
import StatCard from "@/components/dashboard/StatCard";

export default function AdminOverviewPage() {
  const { data, loading, error, reload } = useApi("/api/admin/stats");

  if (loading) return <Loader label="Loading dashboard data..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-rose-800">Admin Overview</h1>
      <p className="mt-1 text-sm text-gray-600">Live numbers from your salon.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Registered Customers" value={data.totalCustomers} />
        <StatCard label="Total Active Services" value={data.totalActiveServices} />
        <StatCard label="Total Appointment Requests" value={data.totalAppointments} />
        <StatCard label="Pending Appointments" value={data.pendingAppointments} />
        <StatCard label="Confirmed Appointments" value={data.confirmedAppointments} />
        <StatCard label="Total Successful Payments" value={data.totalSuccessfulPayments} />
        <StatCard label="Total Revenue" value={formatPrice(data.totalRevenue)} />
      </div>
    </div>
  );
}