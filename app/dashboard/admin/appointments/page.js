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

export default function ManageAppointmentsPage() {
  const [status, setStatus] = useState("");
  const [details, setDetails] = useState(null);
  const [action, setAction] = useState(null);
  const [working, setWorking] = useState(false);

  const { data, loading, error, reload } = useApi(
    `/api/admin/appointments${status ? `?status=${status}` : ""}`
  );

  async function runAction() {
    setWorking(true);
    try {
      const result = await apiFetch(
        `/api/admin/appointments/${action.appointment._id}/${action.type}`,
        { method: "PATCH", auth: true }
      );
      toast.success(result.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setWorking(false);
      setAction(null);
      reload();
    }
  }

  const appointments = data || [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-rose-800">Manage Appointments</h1>
      <p className="mt-1 text-sm text-gray-600">Review requests, then confirm or cancel them.</p>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="mt-6 rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-rose-500 focus:outline-none"
      >
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading appointments..." />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : appointments.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
            No appointments found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-rose-50 text-xs uppercase text-rose-800">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Requested</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{a.customer?.name || "Unknown"}</p>
                      <p className="text-xs text-gray-500">{a.customer?.email}</p>
                    </td>
                    <td className="px-4 py-3">{a.service?.serviceName || "Service removed"}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDate(a.appointmentDate)}
                      <br />
                      <span className="text-xs text-gray-500">{a.timeSlot}</span>
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-3" title={a.message}>
                      {a.message || "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{formatPrice(a.servicePrice)}</td>
                    <td className="px-4 py-3"><StatusBadge value={a.status} /></td>
                    <td className="px-4 py-3"><StatusBadge value={a.paymentStatus} /></td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(a.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setDetails(a)}
                          className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-semibold hover:bg-gray-50"
                        >
                          Details
                        </button>
                        {a.status === "pending" && (
                          <button
                            onClick={() => setAction({ type: "confirm", appointment: a })}
                            className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                        )}
                        {["pending", "confirmed"].includes(a.status) && a.paymentStatus === "unpaid" && (
                          <button
                            onClick={() => setAction({ type: "cancel", appointment: a })}
                            className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Cancel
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
      </div>

      {details && (
        <Modal title="Appointment Details" onClose={() => setDetails(null)}>
          <DetailRow label="Customer">{details.customer?.name || "Unknown"}</DetailRow>
          <DetailRow label="Email">{details.customer?.email || "-"}</DetailRow>
          <DetailRow label="Phone">{details.customer?.phone || "-"}</DetailRow>
          <DetailRow label="Service">{details.service?.serviceName || "Service removed"}</DetailRow>
          <DetailRow label="Category">{details.service?.category || "-"}</DetailRow>
          <DetailRow label="Date">{formatDate(details.appointmentDate)}</DetailRow>
          <DetailRow label="Time">{details.timeSlot}</DetailRow>
          <DetailRow label="Price">{formatPrice(details.servicePrice)}</DetailRow>
          <DetailRow label="Appointment status"><StatusBadge value={details.status} /></DetailRow>
          <DetailRow label="Payment status"><StatusBadge value={details.paymentStatus} /></DetailRow>
          <DetailRow label="Customer message">{details.message || "-"}</DetailRow>
          <DetailRow label="Requested on">{formatDate(details.createdAt)}</DetailRow>
        </Modal>
      )}

      {action && (
        <ConfirmDialog
          title={action.type === "confirm" ? "Confirm appointment?" : "Cancel appointment?"}
          message={
            action.type === "confirm"
              ? `Confirm ${action.appointment.customer?.name || "the customer"}'s booking for ${formatDate(
                  action.appointment.appointmentDate
                )} at ${action.appointment.timeSlot}? They will then be able to pay.`
              : `Cancel ${action.appointment.customer?.name || "the customer"}'s booking for ${formatDate(
                  action.appointment.appointmentDate
                )} at ${action.appointment.timeSlot}?`
          }
          confirmLabel={action.type === "confirm" ? "Confirm" : "Yes, cancel it"}
          danger={action.type === "cancel"}
          loading={working}
          onConfirm={runAction}
          onCancel={() => setAction(null)}
        />
      )}
    </div>
  );
}