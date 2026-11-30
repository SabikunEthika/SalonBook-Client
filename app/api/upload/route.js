import { NextResponse } from "next/server";

const MAX_SIZE = 3 * 1024 * 1024;

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Image must be under 3MB" }, { status: 400 });
    }

    const body = new FormData();
    body.append("image", file);

    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`,
      { method: "POST", body }
    );
    const data = await res.json();

    if (!res.ok || !data.success) {
      return NextResponse.json({ error: "Image upload failed" }, { status: 502 });
    }

    return NextResponse.json({ url: data.data.url });
  } catch (error) {
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}