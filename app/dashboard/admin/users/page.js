"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDate } from "@/lib/format";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Modal from "@/components/dashboard/Modal";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DetailRow from "@/components/dashboard/DetailRow";

export default function ManageUsersPage() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [toToggle, setToToggle] = useState(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, loading, error, reload } = useApi(
    `/api/admin/users?search=${encodeURIComponent(debounced)}`
  );

  async function openDetails(user) {
    setDetails(user);
    setDetailsLoading(true);
    try {
      const full = await apiFetch(`/api/admin/users/${user._id}`, { auth: true });
      setDetails(full);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleToggle() {
    const path = toToggle.isBlocked ? "unblock" : "block";
    setWorking(true);
    try {
      const result = await apiFetch(`/api/admin/users/${toToggle._id}/${path}`, {
        method: "PATCH",
        auth: true,
      });
      toast.success(result.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setWorking(false);
      setToToggle(null);
      reload();
    }
  }

  const users = data || [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-rose-800">Manage Users</h1>
      <p className="mt-1 text-sm text-gray-600">View registered customers and block or unblock them.</p>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email..."
        className="mt-6 w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-rose-500 focus:outline-none"
      />

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading users..." />
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : users.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-gray-500 shadow-sm">
            No customers found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-rose-50 text-xs uppercase text-rose-800">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt={user.name}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-sm font-semibold text-white">
                            {user.name?.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">{user.phone || "-"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={user.isBlocked ? "blocked" : "active"} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => openDetails(user)}
                          className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-semibold hover:bg-gray-50"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => setToToggle(user)}
                          className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                            user.isBlocked
                              ? "border-green-200 text-green-700 hover:bg-green-50"
                              : "border-red-200 text-red-600 hover:bg-red-50"
                          }`}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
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

      {details && (
        <Modal title="User Details" onClose={() => setDetails(null)}>
          <DetailRow label="Name">{details.name}</DetailRow>
          <DetailRow label="Email">{details.email}</DetailRow>
          <DetailRow label="Phone">{details.phone || "-"}</DetailRow>
          <DetailRow label="Role"><span className="capitalize">{details.role}</span></DetailRow>
          <DetailRow label="Account status">
            <StatusBadge value={details.isBlocked ? "blocked" : "active"} />
          </DetailRow>
          <DetailRow label="Joined">{formatDate(details.createdAt)}</DetailRow>
          <DetailRow label="Total appointments">
            {detailsLoading ? "Loading..." : details.appointmentCount ?? "-"}
          </DetailRow>
        </Modal>
      )}

      {toToggle && (
        <ConfirmDialog
          title={toToggle.isBlocked ? "Unblock this user?" : "Block this user?"}
          message={
            toToggle.isBlocked
              ? `${toToggle.name} will be able to use the platform again.`
              : `${toToggle.name} will be signed out and will not be able to use protected features.`
          }
          confirmLabel={toToggle.isBlocked ? "Unblock" : "Block"}
          danger={!toToggle.isBlocked}
          loading={working}
          onConfirm={handleToggle}
          onCancel={() => setToToggle(null)}
        />
      )}
    </div>
  );
}