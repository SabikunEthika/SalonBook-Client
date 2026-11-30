"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function TempDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  async function getToken() {
    const { data, error } = await authClient.token();
    if (error) return toast.error(error.message || "Could not get token");
    console.log("JWT:", data.token);
    toast.success("JWT printed in the browser console (F12)");
  }

  async function logout() {
    await authClient.signOut();
    router.push("/signin");
    router.refresh();
  }

  if (isPending) return <p className="p-8">Loading...</p>;

  if (!session) {
    return (
      <p className="p-8">
        Not signed in.{" "}
        <Link href="/signin" className="underline">
          Sign in
        </Link>
      </p>
    );
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-xl font-bold">Temporary dashboard</h1>
      <pre className="mt-4 overflow-auto rounded bg-gray-100 p-4 text-xs">
        {JSON.stringify(session.user, null, 2)}
      </pre>
      <div className="mt-4 flex gap-3">
        <button onClick={getToken} className="rounded bg-rose-600 px-4 py-2 text-white">
          Get JWT
        </button>
        <button onClick={logout} className="rounded border px-4 py-2">
          Logout
        </button>
      </div>
    </main>
  );
}