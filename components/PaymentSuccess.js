"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";
import Loader from "./Loader";

export default function PaymentSuccess() {
  const sessionId = useSearchParams().get("session_id");
  const { session, isPending } = useRequireAuth();
  const userId = session?.user?.id;

  const [state, setState] = useState("checking");
  const [info, setInfo] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!userId) return;
    if (!sessionId) return;

    let cancelled = false;
    let attempts = 0;
    let timer;

    async function check() {
      try {
        const data = await apiFetch(
          `/api/payments/status?session_id=${encodeURIComponent(sessionId)}`,
          { auth: true }
        );
        if (cancelled) return;
        setInfo(data);
        if (data.paymentStatus === "paid") return setState("paid");
        if (!data.stripePaid) return setState("unpaid");
        attempts += 1;
        if (attempts >= 10) return setState("delayed");
        timer = setTimeout(check, 2000);
      } catch (err) {
        if (!cancelled) {
          setState("error");
          setMessage(err.message);
        }
      }
    }

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userId, sessionId]);

  if (isPending || !session) {
    return <Loader label="Confirming your payment..." />;
  }

  const link = (
    <Link
      href="/dashboard/customer/appointments"
      className="mt-6 inline-block rounded-lg bg-rose-600 px-6 py-2 font-semibold text-white hover:bg-rose-700"
    >
      Go to My Appointments
    </Link>
  );

  if (!sessionId) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-red-700">Missing payment session</h1>
        <p className="mt-3 text-gray-600">We could not find the Stripe payment session information.</p>
        {link}
      </section>
    );
  }

  if (state === "checking") {
    return <Loader label="Confirming your payment..." />;
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center">
      {state === "paid" && (
        <>
          <p className="text-5xl">&#10003;</p>
          <h1 className="mt-4 text-3xl font-bold text-green-700">Payment successful</h1>
          <p className="mt-3 text-gray-600">
            Thank you! We received {formatPrice(info?.amount)} and your appointment is paid.
          </p>
          {link}
        </>
      )}
      {state === "delayed" && (
        <>
          <h1 className="text-3xl font-bold text-amber-700">Payment received</h1>
          <p className="mt-3 text-gray-600">
            Your payment went through, but confirmation is taking a little longer than usual.
            Your appointment will show as paid shortly. Check My Appointments in a minute.
          </p>
          {link}
        </>
      )}
      {state === "unpaid" && (
        <>
          <h1 className="text-3xl font-bold text-red-700">Payment not completed</h1>
          <p className="mt-3 text-gray-600">We could not confirm a payment for this session.</p>
          {link}
        </>
      )}
      {state === "error" && (
        <>
          <h1 className="text-3xl font-bold text-red-700">Something went wrong</h1>
          <p className="mt-3 text-gray-600">{message}</p>
          {link}
        </>
      )}
    </section>
  );
}
