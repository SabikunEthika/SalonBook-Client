"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatPrice } from "@/lib/format";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import SafeImage from "@/components/SafeImage";

export default function ManageServicesPage() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [busyId, setBusyId] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, loading, error, reload } = useApi(
    `/api/admin/services?search=${encodeURIComponent(debounced)}`
  );

  async function toggleStatus(service) {
    const next = service.status === "active" ? "inactive" : "active";
    setBusyId(service._id);
    try {
      await apiFetch(`/api/admin/services/${service._id}/status`, {
        method: "PATCH",
        auth: true,
        body: { status: next },
      });
      toast.success(`Service is now ${next}`);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/services/${toDelete._id}`, { method: "DELETE", auth: true });
      toast.success("Service deleted successfully");
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const services = data || [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-rose-800">Manage Services</h1>
          <p className="mt-1 text-sm text-gray-600">Add, edit, activate or remove salon services.</p>
        </div>
        <Link
          href="/dashboard/admin/services/add"
          className="rounded-lg bg-rose-600 px-5 py-2 font-semibold text-white hover:bg-rose-700"
        >
          Add New Service
        </Link>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search services by name..."
        className="mt-6 w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-rose-500 focus:outline-none"
      />

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading services..." />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : services.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
            No services found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-rose-50 text-xs uppercase text-rose-800">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {services.map((service) => (
                  <tr key={service._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={service.image}
                          alt={service.serviceName}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <span className="font-medium">{service.serviceName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{service.category}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatPrice(service.price)}</td>
                    <td className="whitespace-nowrap px-4 py-3">{service.duration} min</td>
                    <td className="px-4 py-3"><StatusBadge value={service.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/dashboard/admin/services/${service._id}/edit`}
                          className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-semibold hover:bg-gray-50"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => toggleStatus(service)}
                          disabled={busyId === service._id}
                          className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-semibold hover:bg-gray-50 disabled:opacity-60"
                        >
                          {service.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          onClick={() => setToDelete(service)}
                          className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete this service?"
          message={`"${toDelete.serviceName}" will be permanently removed. This cannot be undone.`}
          confirmLabel="Delete"
          danger
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
