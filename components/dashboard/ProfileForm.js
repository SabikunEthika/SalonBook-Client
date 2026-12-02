"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function ProfileForm({ user }) {
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [imageUrl, setImageUrl] = useState(user.image || "");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const filePreview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  const preview = filePreview || imageUrl;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedUrl = imageUrl.trim();

    if (!trimmedName) return toast.error("Name is required");
    if (trimmedPhone && !/^[+\d][\d\s-]{6,19}$/.test(trimmedPhone)) {
      return toast.error("Please enter a valid phone number");
    }
    if (!file && trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      return toast.error("Image URL must start with http:// or https://");
    }

    setSaving(true);
    try {
      let image = trimmedUrl;
      if (file) {
        const fd = new FormData();
        fd.append("image", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Image upload failed");
        image = data.url;
      }

      const payload = { name: trimmedName, phone: trimmedPhone };
      if (image) payload.image = image;

      const { error } = await authClient.updateUser(payload);
      if (error) throw new Error(error.message || "Failed to update profile");

      toast.success("Profile updated successfully");
      setFile(null);
      setImageUrl(image);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const input =
    "w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-rose-500 focus:outline-none";

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-rose-800">My Profile</h1>
      <p className="mt-1 text-sm text-gray-600">Update your basic information.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          {preview ? (
            <img
              src={preview}
              alt="Profile preview"
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-600 text-3xl font-semibold text-white">
              {name.charAt(0).toUpperCase() || "?"}
            </span>
          )}
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium">Upload a new image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className={input}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">...or Image URL</label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            className={input}
          />
          <p className="mt-1 text-xs text-gray-500">If you choose both, the uploaded file is used.</p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Full Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={input} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input type="email" value={user.email} disabled className={`${input} bg-gray-100 text-gray-500`} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1XXX-XXXXXX"
            className={input}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Role</label>
          <input type="text" value={user.role} disabled className={`${input} bg-gray-100 capitalize text-gray-500`} />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-rose-600 px-6 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}