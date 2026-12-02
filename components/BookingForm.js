"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

function todayLocal() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export default function BookingForm({ serviceId }) {
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState("");
  const [message, setMessage] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  async function loadSlots(selectedDate) {
    setLoadingSlots(true);
    try {
      const data = await apiFetch(
        `/api/appointments/availability?date=${selectedDate}`,
        { auth: true }
      );
      setSlots(data.slots);
    } catch (err) {
      toast.error(err.message);
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  function handleDateChange(e) {
    const value = e.target.value;
    setDate(value);
    setSlot("");
    setSlots([]);
    if (value) loadSlots(value);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!date) return toast.error("Please select an appointment date");
    if (!slot) return toast.error("Please select a time slot");

    setSubmitting(true);
    try {
      await apiFetch("/api/appointments", {
        method: "POST",
        auth: true,
        body: { serviceId, appointmentDate: date, timeSlot: slot, message },
      });
      toast.success("Appointment request submitted! Waiting for confirmation.");
      setBooked(true);
    } catch (err) {
      toast.error(err.message);
      if (err.status === 409) {
        setSlot("");
        loadSlots(date);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (booked) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
        <h3 className="text-lg font-semibold text-green-800">Request submitted</h3>
        <p className="mt-1 text-sm text-green-700">
          Your appointment is pending. You can pay once the salon confirms it.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/dashboard/customer/appointments"
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            View my appointments
          </Link>
          <button
            onClick={() => {
              setBooked(false);
              setDate("");
              setSlot("");
              setSlots([]);
              setMessage("");
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold"
          >
            Book another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-rose-800">Book your appointment</h3>

      <div>
        <label className="mb-1 block text-sm font-medium">Appointment Date</label>
        <input
          type="date"
          value={date}
          min={todayLocal()}
          onChange={handleDateChange}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-rose-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Available Time Slot</label>
        {!date ? (
          <p className="text-sm text-gray-500">Select a date to see available slots.</p>
        ) : loadingSlots ? (
          <p className="text-sm text-gray-500">Checking availability...</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {slots.map((item) => (
              <button
                type="button"
                key={item.slot}
                disabled={!item.available}
                onClick={() => setSlot(item.slot)}
                className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${
                  slot === item.slot
                    ? "border-rose-600 bg-rose-600 text-white"
                    : item.available
                    ? "border-gray-300 hover:border-rose-400"
                    : "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                }`}
              >
                {item.slot}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Additional Message (optional)</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Anything the stylist should know?"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-rose-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-rose-600 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
      >
        {submitting ? "Submitting request..." : "Request Appointment"}
      </button>
    </form>
  );
}