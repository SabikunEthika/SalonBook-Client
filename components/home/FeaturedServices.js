"use client";

import Link from "next/link";
import { useApi } from "@/lib/useApi";
import Loader from "../Loader";
import ServiceCard from "../ServiceCard";

export default function FeaturedServices() {
  const { data, loading, error, reload } = useApi("/api/services?limit=6", { auth: false });
  const services = data || [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold text-rose-800">Featured Services</h2>
          <p className="mt-2 text-gray-600">Our most loved treatments, ready to book.</p>
        </div>
        <Link href="/services" className="hidden text-sm font-semibold text-rose-700 underline sm:block">
          View all services
        </Link>
      </div>

      <div className="mt-8">
        {loading ? (
          <Loader label="Loading services..." />
        ) : error ? (
          <div className="rounded-xl bg-red-50 p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={reload}
              className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : services.length === 0 ? (
          <p className="py-10 text-center text-gray-500">No services available right now.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
