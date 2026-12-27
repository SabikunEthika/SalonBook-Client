import Link from "next/link";

export const metadata = {
  title: "Payment Cancelled - SalonBook",
};

export default function PaymentCancelPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-3xl font-bold text-red-700">Payment cancelled</h1>
      <p className="mt-3 text-gray-600">
        You were not charged. Your appointment is still confirmed, and you can pay whenever you
        are ready.
      </p>
      <Link
        href="/dashboard/customer/appointments"
        className="mt-6 inline-block rounded-lg bg-rose-600 px-6 py-2 font-semibold text-white hover:bg-rose-700"
      >
        Back to My Appointments
      </Link>
    </section>
  );
}