import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");
  if (key) {
    const block = await prisma.contentBlock.findUnique({ where: { key } });
    return NextResponse.json({ block });
  }
  const blocks = await prisma.contentBlock.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ blocks });
}

const updateContentSchema = z.object({
  key: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(120),
  body: z.string().trim().min(2).max(12000),
  metadata: z.unknown().optional(),
  ownerApproved: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const raw = await request.json();
    const parsed = updateContentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid content update." },
        { status: 400 }
      );
    }

    const updated = await prisma.contentBlock.upsert({
      where: { key: parsed.data.key },
      update: {
        title: parsed.data.title,
        body: parsed.data.body,
        ...(parsed.data.metadata !== undefined
          ? { metadata: parsed.data.metadata as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.ownerApproved !== undefined
          ? {
              ownerApproved: parsed.data.ownerApproved,
              isEditablePlaceholder: !parsed.data.ownerApproved,
            }
          : {}),
        updatedBy: session.email,
      },
      create: {
        key: parsed.data.key,
        title: parsed.data.title,
        body: parsed.data.body,
        metadata: (parsed.data.metadata ?? {}) as Prisma.InputJsonValue,
        ownerApproved: parsed.data.ownerApproved ?? false,
        isEditablePlaceholder: !(parsed.data.ownerApproved ?? false),
        updatedBy: session.email,
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "CONTENT_UPDATED",
      entityType: "ContentBlock",
      entityId: updated.key,
      details: { ownerApproved: updated.ownerApproved },
    });

    return NextResponse.json({ block: updated });
  } catch (err) {
    console.error("Update content error:", err);
    return NextResponse.json({ error: "Failed to save content block." }, { status: 500 });
  }
}
