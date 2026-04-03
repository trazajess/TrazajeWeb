import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isS3Configured, listS3Folder } from "@/lib/s3";

function ensureAdmin(session: Awaited<ReturnType<typeof auth>>) {
  return Boolean(session?.user && session.user.role === "admin");
}

export async function GET() {
  const session = await auth();

  if (!ensureAdmin(session)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  if (!isS3Configured()) {
    return NextResponse.json({
      configured: false,
      files: [],
      message: "Completa las variables AWS_* para activar este modulo.",
    });
  }

  const [siteImages, catalogImages, pdfs] = await Promise.all([
    listS3Folder("public/images/site/"),
    listS3Folder("public/images/catalog/"),
    listS3Folder("public/pdfs/"),
  ]);

  return NextResponse.json({
    configured: true,
    folders: {
      siteImages,
      catalogImages,
      pdfs,
    },
  });
}
