import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", database: "connected", timezone: "Asia/Karachi" });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json({ status: "error", database: "disconnected" }, { status: 500 });
  }
}
