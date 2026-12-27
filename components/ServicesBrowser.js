"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FaSearch } from "react-icons/fa";
import { apiFetch } from "@/lib/api";
import Loader from "./Loader";
import ServiceCard from "./ServiceCard";

export default function ServicesBrowser() {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [sort, setSort] = useState("");
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    apiFetch("/api/categories")
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (debounced) params.set("search", debounced);
        if (category) params.set("category", category);
        if (sort) params.set("sort", sort);
        const data = await apiFetch(`/api/services?${params.toString()}`);
        if (!ignore) setServices(data);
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
  }, [debounced, category, sort, reloadKey]);

  const field =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-rose-500 focus:outline-none";

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold text-rose-800">Browse Salon Services</h1>
      <p className="mt-2 text-gray-600">
        Find the perfect treatment and book your appointment.
      </p>

      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_220px_220px]">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services by name..."
            className={`${field} pl-10`}
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={field}>
          <option value="">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      <div className="mt-8">
        {loading ? (
          <Loader label="Fetching services..." />
        ) : error ? (
          <div className="rounded-xl bg-red-50 p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : services.length === 0 ? (
          <p className="py-16 text-center text-gray-500">
            No services match your search. Try a different name or category.
          </p>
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