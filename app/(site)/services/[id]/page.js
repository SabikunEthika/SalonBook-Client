"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaClock } from "react-icons/fa";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";
import Loader from "@/components/Loader";
import BookingForm from "@/components/BookingForm";
import SafeImage from "@/components/SafeImage";

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const { session, isPending } = useRequireAuth();
  const userId = session?.user?.id;

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch(`/api/services/${id}`, { auth: true });
        if (!ignore) setService(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [id, userId]);

  if (isPending || !session) return <Loader label="Checking your session..." />;
  if (loading) return <Loader label="Loading service details..." />;

  if (error) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-rose-800">Unable to load this service</h1>
        <p className="mt-3 text-gray-600">{error}</p>
        <Link
          href="/services"
          className="mt-6 inline-block rounded-lg bg-rose-600 px-6 py-2 font-semibold text-white hover:bg-rose-700"
        >
          Back to Services
        </Link>
      </section>
    );
  }

  if (!service) return null;

  const isAdmin = session.user.role === "admin";
  const isActive = service.status === "active";

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/services" className="text-sm text-rose-700 underline">
        &larr; Back to services
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <SafeImage
          src={service.image}
          alt={service.serviceName}
          className="h-72 w-full rounded-2xl object-cover md:h-full"
        />

        <div>
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
            {service.category}
          </span>
          <h1 className="mt-3 text-3xl font-bold">{service.serviceName}</h1>
          <p className="mt-4 text-gray-700">{service.description}</p>

          <div className="mt-6 flex gap-10">
            <div>
              <p className="text-xs uppercase text-gray-500">Price</p>
              <p className="text-2xl font-bold text-rose-700">{formatPrice(service.price)}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500">Duration</p>
              <p className="flex items-center gap-2 text-2xl font-bold text-gray-800">
                <FaClock className="text-base text-gray-500" /> {service.duration} min
              </p>
            </div>
          </div>

          <div className="mt-8">
            {isAdmin ? (
              <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                Admin accounts cannot submit appointment requests.
              </p>
            ) : !isActive ? (
              <p className="rounded-lg bg-gray-100 p-4 text-sm text-gray-700">
                This service is currently unavailable for booking.
              </p>
            ) : showForm ? (
              <BookingForm serviceId={service._id} />
            ) : (
              <button
                onClick={() => setShowForm(true)}
                className="w-full rounded-lg bg-rose-600 py-3 font-semibold text-white hover:bg-rose-700"
              >
                Book Appointment
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
