import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";

const VALID_FOLDERS = ["logos", "banners", "events"];

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ORGANIZER" || !user.organization) {
    return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "events");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image selected" }, { status: 400 });
  }
  if (!VALID_FOLDERS.includes(folder)) {
    return NextResponse.json({ error: "Invalid upload folder" }, { status: 400 });
  }

  try {
    const url = await uploadImage(file, `eventra/${folder}`);
    return NextResponse.json({ url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
