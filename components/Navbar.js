"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FaBars, FaChevronDown, FaTimes } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";

function Avatar({ user }) {
  if (user.image) {
    return (
      <img
        src={user.image}
        alt={user.name}
        referrerPolicy="no-referrer"
        className="h-8 w-8 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-600 text-sm font-semibold text-white">
      {user.name?.charAt(0).toUpperCase()}
    </span>
  );
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const links = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Browse Services" },
    ...(user
      ? [
          { href: "/salon", label: "Salon Details" },
          { href: "/dashboard", label: "Dashboard" },
        ]
      : []),
  ];

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const closeAll = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  async function handleLogout() {
    closeAll();
    await authClient.signOut();
    toast.success("Logged out successfully");
    router.push("/");
    router.refresh();
  }

  const linkClass = (href) =>
    `text-sm font-medium transition ${
      isActive(href) ? "text-rose-700" : "text-gray-600 hover:text-rose-700"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-rose-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-2xl font-bold text-rose-700">
          SalonBook
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-gray-100" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-gray-200 py-1 pl-1 pr-3 hover:bg-gray-50"
              >
                <Avatar user={user} />
                <span className="max-w-[120px] truncate text-sm font-medium">
                  {user.name}
                </span>
                <FaChevronDown className="text-xs text-gray-500" />
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-gray-100 bg-white p-2 shadow-lg">
                  <p className="truncate px-3 py-2 text-sm font-semibold">
                    {user.name}
                  </p>
                  <Link
                    href="/dashboard"
                    onClick={closeAll}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-rose-50"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/signin"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="text-xl text-gray-700 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </nav>

      {menuOpen && (
        <div className="space-y-1 border-t border-gray-100 px-4 py-3 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeAll}
              className={`block rounded-lg px-3 py-2 ${linkClass(link.href)}`}
            >
              {link.label}
            </Link>
          ))}
          {isPending ? null : user ? (
            <>
              <p className="px-3 pt-2 text-sm font-semibold text-gray-800">
                {user.name}
              </p>
              <button
                onClick={handleLogout}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link
                href="/signin"
                onClick={closeAll}
                className="flex-1 rounded-lg border border-rose-200 py-2 text-center text-sm font-semibold text-rose-700"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={closeAll}
                className="flex-1 rounded-lg bg-rose-600 py-2 text-center text-sm font-semibold text-white"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}