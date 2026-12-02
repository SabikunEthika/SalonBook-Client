import toast from "react-hot-toast";
import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function apiFetch(
  path,
  { method = "GET", body, auth = false } = {}
) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";

  if (auth) {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      throw new Error("Please sign in to continue");
    }
    headers.Authorization = `Bearer ${data.token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Cannot reach the server. Please check your connection and try again."
    );
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (data.code === "BLOCKED") {
      toast.error("Your account has been blocked. Please contact the salon.");
      await authClient.signOut();
      setTimeout(() => window.location.assign("/signin"), 1500);
    }
    const error = new Error(data.message || "Something went wrong");
    error.status = res.status;
    error.code = data.code;
    throw error;
  }

  return data;
}