"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FaBars,
  FaCalendarAlt,
  FaCalendarCheck,
  FaCut,
  FaHome,
  FaPlusCircle,
  FaReceipt,
  FaSignOutAlt,
  FaThLarge,
  FaTimes,
  FaUser,
  FaUsers,
} from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { useRequireAuth } from "@/lib/useRequireAuth";
import Loader from "@/components/Loader";
import ErrorBox from "@/components/dashboard/ErrorBox";

const NAV = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: FaThLarge, exact: true },
    { href: "/dashboard/customer/appointments", label: "My Appointments", icon: FaCalendarAlt },
    { href: "/dashboard/customer/profile", label: "My Profile", icon: FaUser },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: FaThLarge, exact: true },
    { href: "/dashboard/admin/services", label: "Manage Services", icon: FaCut, exact: true },
    { href: "/dashboard/admin/services/add", label: "Add Service", icon: FaPlusCircle, exact: true },
    { href: "/dashboard/admin/appointments", label: "Manage Appointments", icon: FaCalendarCheck },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: FaUsers },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: FaReceipt },
    { href: "/dashboard/admin/profile", label: "My Profile", icon: FaUser },
  ],
};

function FullPageLoader({ label }) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader label={label} />
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, isPending } = useRequireAuth();
  const userId = session?.user?.id;

  const [me, setMe] = useState(null);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [open, setOpen] = useState(false);

  const section = pathname.split("/")[2];
  const ready = me && me.id === userId;

  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    apiFetch("/api/me", { auth: true })
      .then((data) => {
        if (!ignore) setMe(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [userId, retryKey]);

  function retryProfile() {
    setError("");
    setRetryKey((key) => key + 1);
  }

  useEffect(() => {
    if (ready && section !== me.role) {
      router.replace(`/dashboard/${me.role}`);
    }
  }, [ready, section, me, router]);

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out successfully");
    router.push("/signin");
    router.refresh();
  }

  if (isPending || !session) return <FullPageLoader label="Checking your session..." />;

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <ErrorBox message={error} onRetry={retryProfile} />
        </div>
      </div>
    );
  }

  if (!ready) return <FullPageLoader label="Loading your dashboard..." />;
  if (section !== me.role) return <FullPageLoader label="Redirecting..." />;

  const items = NAV[me.role] || [];
  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 transform flex-col bg-rose-950 text-rose-100 transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/" className="text-xl font-bold text-white">
            SalonBook
          </Link>
          <button className="text-lg lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <FaTimes />
          </button>
        </div>

        <p className="px-5 text-xs uppercase tracking-wide text-rose-300">
          {me.role === "admin" ? "Admin Panel" : "Customer Panel"}
        </p>

        <nav className="mt-3 flex-1 space-y-1 overflow-y-auto px-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive(item) ? "bg-rose-700 text-white" : "hover:bg-rose-900"
                }`}
              >
                <Icon /> {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-rose-900 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-rose-900"
          >
            <FaHome /> Back to site
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-rose-900"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
          <button className="text-xl text-gray-700 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <FaBars />
          </button>
          <p className="text-sm text-gray-600">
            Signed in as <span className="font-semibold text-gray-800">{me.name}</span>
          </p>
        </header>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
