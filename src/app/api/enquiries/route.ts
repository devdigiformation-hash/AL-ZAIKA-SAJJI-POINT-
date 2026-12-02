import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { normalizePakistanPhone } from "@/lib/format";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";
import { createEnquirySchema } from "@/lib/validation";

export async function GET() {
  const session = await getSessionUser();
  if (!session || !isStaffRole(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ enquiries });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`enquiry:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages submitted. Please wait before trying again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid enquiry details." },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        name: parsed.data.name,
        phone: normalizePakistanPhone(parsed.data.phone),
        email: parsed.data.email || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch (err) {
    console.error("Create enquiry error:", err);
    return NextResponse.json({ error: "Unable to send enquiry." }, { status: 500 });
  }
}

const patchEnquirySchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED"]),
  adminReplyNote: z.string().trim().max(400).optional().nullable(),
});

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || !isStaffRole(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = patchEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }

    const updated = await prisma.enquiry.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        adminReplyNote: parsed.data.adminReplyNote ?? null,
      },
    });

    await recordAuditLog({
      actorId: session.sub,
      actorEmail: session.email,
      actorRole: session.role,
      action: "ENQUIRY_UPDATED",
      entityType: "Enquiry",
      entityId: updated.id,
      details: { status: updated.status },
    });

    return NextResponse.json({ enquiry: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}
