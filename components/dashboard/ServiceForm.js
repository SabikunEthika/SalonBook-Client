"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import SafeImage from "@/components/SafeImage";

export default function ServiceForm({ service }) {
  const router = useRouter();
  const isEdit = Boolean(service);

  const [form, setForm] = useState({
    serviceName: service?.serviceName || "",
    category: service?.category || "",
    description: service?.description || "",
    price: service?.price ?? "",
    duration: service?.duration ?? "",
    status: service?.status || "active",
  });
  const [file, setFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  const filePreview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  const preview = filePreview || service?.image || "";

  useEffect(() => {
    apiFetch("/api/categories")
      .then((list) => setCategories(list.map((c) => c.name)))
      .catch(() => toast.error("Could not load categories"));
  }, []);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  function handleFile(e) {
    const picked = e.target.files?.[0] || null;
    if (picked && !picked.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      e.target.value = "";
      return;
    }
    if (picked && picked.size > 3 * 1024 * 1024) {
      toast.error("Image must be under 3MB");
      e.target.value = "";
      return;
    }
    setFile(picked);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const price = Number(form.price);
    const duration = Number(form.duration);

    if (!form.serviceName.trim()) return toast.error("Service name is required");
    if (!form.category) return toast.error("Please choose a category");
    if (!form.description.trim()) return toast.error("Description is required");
    if (!Number.isFinite(price) || price <= 0) return toast.error("Price must be a positive number");
    if (!Number.isFinite(duration) || duration <= 0) return toast.error("Duration must be a positive number");
    if (!file && !service?.image) return toast.error("Please upload a service image");

    setSaving(true);
    try {
      let image = service?.image || "";
      if (file) {
        const fd = new FormData();
        fd.append("image", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Image upload failed");
        image = data.url;
      }

      const body = {
        serviceName: form.serviceName.trim(),
        category: form.category,
        description: form.description.trim(),
        price,
        duration,
        image,
        status: form.status,
      };

      if (isEdit) {
        await apiFetch(`/api/admin/services/${service._id}`, { method: "PUT", auth: true, body });
        toast.success("Service updated successfully");
      } else {
        await apiFetch("/api/admin/services", { method: "POST", auth: true, body });
        toast.success("Service created successfully");
      }
      router.push("/dashboard/admin/services");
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
      <h1 className="text-2xl font-bold text-rose-800">
        {isEdit ? "Update Service" : "Add New Service"}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-2xl bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm font-medium">Service Name</label>
          <input type="text" value={form.serviceName} onChange={update("serviceName")} className={input} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Service Category</label>
          <select value={form.category} onChange={update("category")} className={input}>
            <option value="">Select a category</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea rows={4} value={form.description} onChange={update("description")} className={input} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Price (USD)</label>
            <input type="number" min="0" step="0.01" value={form.price} onChange={update("price")} className={input} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Estimated Duration (minutes)</label>
            <input type="number" min="1" step="1" value={form.duration} onChange={update("duration")} className={input} />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Service Status</label>
          <select value={form.status} onChange={update("status")} className={input}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Service Image</label>
          <input type="file" accept="image/*" onChange={handleFile} className={input} />
          {isEdit && (
            <p className="mt-1 text-xs text-gray-500">Leave empty to keep the current image.</p>
          )}
          {preview && (
            <SafeImage key={preview} src={preview} alt="Service preview" className="mt-3 h-40 w-64 rounded-lg object-cover" />
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-rose-600 px-6 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : isEdit ? "Update Service" : "Add Service"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard/admin/services")}
            className="rounded-lg border border-gray-300 px-6 py-2 font-semibold hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
