import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// Dynamic route setup since it processes POST uploads
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const filename = `hhgoa-pfp-${Date.now()}.png`;
    let fileUrl = "";

    // Attempt Vercel Blob upload if token exists and doesn't look like a placeholder
    const hasToken = process.env.BLOB_READ_WRITE_TOKEN && 
                     !process.env.BLOB_READ_WRITE_TOKEN.includes("placeholder") && 
                     process.env.BLOB_READ_WRITE_TOKEN.trim() !== "";

    if (hasToken) {
      try {
        const blob = await put(filename, file, {
          access: "public",
        });
        fileUrl = blob.url;
      } catch (vercelError) {
        console.warn(
          "[HH Goa PFP Maker] Vercel Blob upload failed, running local fallback:", 
          vercelError.message
        );
      }
    }

    // Local fallback if Vercel upload failed, wasn't configured, or lacks tokens
    if (!fileUrl) {
      console.log("[HH Goa PFP Maker] Saving file to local public storage fallback.");
      const buffer = Buffer.from(await file.arrayBuffer());
      const tempDir = path.join(process.cwd(), "public", "temp-uploads");
      
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      
      const filePath = path.join(tempDir, filename);
      await fs.promises.writeFile(filePath, buffer);
      
      const origin = new URL(request.url).origin;
      fileUrl = `${origin}/temp-uploads/${filename}`;
    }

    // Base64url encode the final URL
    const id = Buffer.from(fileUrl).toString("base64url");

    return NextResponse.json({
      success: true,
      id,
      url: fileUrl,
    });
  } catch (error) {
    console.error("[HH Goa PFP Maker] Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed: " + error.message },
      { status: 500 }
    );
  }
}
