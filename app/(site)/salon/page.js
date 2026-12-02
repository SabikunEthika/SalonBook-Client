"use client";

import Link from "next/link";
import { FaClock, FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import { SALON } from "@/lib/siteInfo";
import { useRequireAuth } from "@/lib/useRequireAuth";
import Loader from "@/components/Loader";

export default function SalonDetailsPage() {
  const { session, isPending } = useRequireAuth();

  if (isPending || !session) return <Loader label="Checking your session..." />;

  const card = "rounded-2xl bg-white p-6 shadow-sm";

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-bold text-rose-800">Salon Details</h1>
      <p className="mt-2 max-w-2xl text-gray-600">{SALON.description}</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className={card}>
          <h2 className="flex items-center gap-2 font-semibold text-rose-700">
            <FaMapMarkerAlt /> Address
          </h2>
          <p className="mt-3 text-gray-700">{SALON.address}</p>
        </div>

        <div className={card}>
          <h2 className="flex items-center gap-2 font-semibold text-rose-700">
            <FaClock /> Opening Hours
          </h2>
          <ul className="mt-3 space-y-1 text-gray-700">
            {SALON.hours.map((slot) => (
              <li key={slot.days}>
                {slot.days}: <span className="font-medium">{slot.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={card}>
          <h2 className="flex items-center gap-2 font-semibold text-rose-700">
            <FaPhoneAlt /> Phone
          </h2>
          <p className="mt-3 text-gray-700">{SALON.phone}</p>
        </div>

        <div className={card}>
          <h2 className="flex items-center gap-2 font-semibold text-rose-700">
            <FaEnvelope /> Email
          </h2>
          <p className="mt-3 text-gray-700">{SALON.email}</p>
        </div>
      </div>

      <Link
        href="/services"
        className="mt-8 inline-block rounded-lg bg-rose-600 px-6 py-3 font-semibold text-white hover:bg-rose-700"
      >
        Explore Salon Services
      </Link>
    </section>
  );
}