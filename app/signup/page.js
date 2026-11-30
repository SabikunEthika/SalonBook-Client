"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function uploadImage(file) {
    const fd = new FormData();
    fd.append("image", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Image upload failed");
    return data.url;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const imageUrl = String(form.get("imageUrl") || "").trim();
    const imageFile = form.get("imageFile");

    if (!name) return toast.error("Full name is required");
    if (password.length < 6)
      return toast.error("Password must be at least 6 characters");
    if (!/[A-Z]/.test(password))
      return toast.error("Password needs one uppercase letter");
    if (!/[a-z]/.test(password))
      return toast.error("Password needs one lowercase letter");

    setLoading(true);
    try {
      let image = imageUrl || undefined;
      if (imageFile && imageFile.size > 0) {
        image = await uploadImage(imageFile);
      }

      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image,
      });

      if (error) {
        toast.error(error.message || "Sign up failed");
        return;
      }

      toast.success("Account created successfully");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
    if (error) toast.error(error.message || "Google sign in failed");
  }

  const input =
    "w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-rose-500 focus:outline-none";

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-rose-700">Create your account</h1>
        <p className="mt-1 text-sm text-gray-500">Join SalonBook to book services.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Full Name</label>
            <input name="name" type="text" required className={input} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input name="email" type="email" required className={input} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <input name="password" type="password" required className={input} />
            <p className="mt-1 text-xs text-gray-500">
              Min 6 characters, one uppercase and one lowercase letter.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              Profile Image (upload a file)
            </label>
            <input name="imageFile" type="file" accept="image/*" className={input} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              ...or Profile Image URL
            </label>
            <input name="imageUrl" type="url" placeholder="https://..." className={input} />
            <p className="mt-1 text-xs text-gray-500">
              If you choose both, the uploaded file is used.
            </p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-rose-600 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <button
          onClick={handleGoogle}
          className="mt-4 w-full rounded-lg border border-gray-300 py-2 font-medium hover:bg-gray-50"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/signin" className="font-semibold text-rose-700 underline">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}