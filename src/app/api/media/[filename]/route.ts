import { promises as fs } from "node:fs";
import path from "node:path";
import { LOCAL_UPLOADS_DIR } from "@/lib/data/local-store";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

type Context = { params: Promise<{ filename: string }> };

export async function GET(_request: Request, context: Context) {
  const { filename } = await context.params;
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes("..")) {
    return new Response("Not found", { status: 404 });
  }
  const ext = path.extname(filename).toLowerCase();
  const type = MIME[ext];
  if (!type) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const buffer = await fs.readFile(path.join(LOCAL_UPLOADS_DIR, filename));
    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": type,
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
