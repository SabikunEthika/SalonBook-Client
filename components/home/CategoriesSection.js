"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import Loader from "../Loader";

export default function CategoriesSection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/categories")
      .then(setCategories)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-rose-50 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="text-3xl font-bold text-rose-800">Explore by Category</h2>
        <p className="mt-2 text-gray-600">Choose a category to see the services inside it.</p>

        <div className="mt-8">
          {loading ? (
            <Loader label="Loading categories..." />
          ) : error ? (
            <p className="text-center text-red-700">{error}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  href={`/services?category=${encodeURIComponent(category.name)}`}
                  className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <h3 className="font-semibold text-gray-800">{category.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {category.count} {category.count === 1 ? "service" : "services"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}