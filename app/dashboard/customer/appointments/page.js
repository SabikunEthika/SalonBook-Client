"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDate, formatPrice } from "@/lib/format";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Modal from "@/components/dashboard/Modal";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DetailRow from "@/components/dashboard/DetailRow";
import SafeImage from "@/components/SafeImage";

export default function CustomerAppointmentsPage() {
  const { data, loading, error, reload } = useApi("/api/appointments/my");
  const [details, setDetails] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [working, setWorking] = useState(false);
  const [payingId, setPayingId] = useState("");

  async function cancelAppointment() {
    setWorking(true);
    try {
      const result = await apiFetch(`/api/appointments/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        auth: true,
      });
      toast.success(result.message || "Appointment cancelled");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setWorking(false);
      setCancelTarget(null);
      reload();
    }
  }

  async function payForAppointment(appointmentId) {
    setPayingId(appointmentId);
    try {
      const result = await apiFetch("/api/payments/checkout", {
        method: "POST",
        auth: true,
        body: { appointmentId },
      });
      if (!result.url) throw new Error("Stripe did not return a checkout URL");
      window.location.assign(result.url);
    } catch (err) {
      toast.error(err.message);
      setPayingId("");
    }
  }

  if (loading) return <Loader label="Loading your appointments..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const appointments = data || [];
  const payableAppointments = appointments.filter(
    (appointment) =>
      appointment.status === "confirmed" && appointment.paymentStatus === "unpaid"
  );
  const hasConfirmedAppointment = appointments.some(
    (appointment) => appointment.status === "confirmed"
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-rose-800">My Appointments</h1>
          <p className="mt-1 text-sm text-gray-600">
            View request details, cancel pending requests, or pay confirmed bookings.
          </p>
        </div>
        <button
          onClick={reload}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-white"
        >
          Refresh
        </button>
      </div>

      {payableAppointments.length > 0 && (
        <section className="mt-6 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 to-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-600">
                Payment due
              </p>
              <h2 className="mt-1 text-xl font-bold text-rose-950">
                Your confirmed appointment is ready to pay
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-gray-600">
                Complete payment securely with Stripe. Your appointment will be marked paid after the verified webhook is received.
              </p>
            </div>
            <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">
              {payableAppointments.length} payment{payableAppointments.length === 1 ? "" : "s"} due
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {payableAppointments.map((appointment) => (
              <div
                key={appointment._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-100 bg-white p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">
                    {appointment.service?.serviceName || "Salon appointment"}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {formatDate(appointment.appointmentDate)} · {appointment.timeSlot}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-rose-700">
                    {formatPrice(appointment.servicePrice)}
                  </span>
                  <button
                    type="button"
                    onClick={() => payForAppointment(appointment._id)}
                    disabled={payingId === appointment._id}
                    className="touch-manipulation rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                  >
                    {payingId === appointment._id ? "Opening…" : "Pay Now"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {appointments.length > 0 && payableAppointments.length === 0 && !hasConfirmedAppointment && (
        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          Payment will appear here after an administrator confirms one of your pending appointment requests.
        </div>
      )}

      {appointments.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
          You have no appointment requests yet.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-rose-50 text-xs uppercase text-rose-800">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Requested</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appointments.map((appointment) => (
                <tr key={appointment._id}>
                  <td className="px-4 py-3">
                    <div className="flex min-w-48 items-center gap-3">
                      {appointment.service?.image ? (
                        <SafeImage
                          src={appointment.service.image}
                          alt={appointment.service.serviceName || "Salon service"}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-rose-100" aria-hidden="true" />
                      )}
                      <div>
                        <p className="font-medium">{appointment.service?.serviceName || "Service removed"}</p>
                        <p className="text-xs text-gray-500">{appointment.service?.category || "-"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDate(appointment.appointmentDate)}
                    <br />
                    <span className="text-xs text-gray-500">{appointment.timeSlot}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatPrice(appointment.servicePrice)}</td>
                  <td className="px-4 py-3"><StatusBadge value={appointment.status} /></td>
                  <td className="px-4 py-3"><StatusBadge value={appointment.paymentStatus} /></td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(appointment.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex min-w-36 flex-wrap gap-2">
                      <button
                        onClick={() => setDetails(appointment)}
                        className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-semibold hover:bg-gray-50"
                      >
                        Details
                      </button>
                      {appointment.status === "pending" && (
                        <button
                          onClick={() => setCancelTarget(appointment)}
                          className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      )}
                      {appointment.status === "confirmed" && appointment.paymentStatus === "unpaid" && (
                        <button
                          onClick={() => payForAppointment(appointment._id)}
                          disabled={payingId === appointment._id}
                          className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {payingId === appointment._id ? "Opening..." : "Pay now"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {details && (
        <Modal title="Appointment Details" onClose={() => setDetails(null)}>
          <DetailRow label="Service">{details.service?.serviceName || "Service removed"}</DetailRow>
          <DetailRow label="Category">{details.service?.category || "-"}</DetailRow>
          <DetailRow label="Date">{formatDate(details.appointmentDate)}</DetailRow>
          <DetailRow label="Time">{details.timeSlot}</DetailRow>
          <DetailRow label="Price">{formatPrice(details.servicePrice)}</DetailRow>
          <DetailRow label="Appointment status"><StatusBadge value={details.status} /></DetailRow>
          <DetailRow label="Payment status"><StatusBadge value={details.paymentStatus} /></DetailRow>
          <DetailRow label="Message">{details.message || "-"}</DetailRow>
          <DetailRow label="Requested on">{formatDate(details.createdAt)}</DetailRow>
        </Modal>
      )}

      {cancelTarget && (
        <ConfirmDialog
          title="Cancel appointment request?"
          message={`Cancel your appointment request for ${formatDate(cancelTarget.appointmentDate)} at ${cancelTarget.timeSlot}?`}
          confirmLabel="Yes, cancel it"
          danger
          loading={working}
          onConfirm={cancelAppointment}
          onCancel={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
}
