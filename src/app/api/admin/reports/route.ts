import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageCatalogOrSettings, getSessionUser } from "@/lib/auth";
import {
  buildCsvReport,
  buildPdfReport,
  buildXlsxReport,
  ReportSummaryPayload,
} from "@/lib/export";

function getWindowDates(range: string, fromStr?: string | null, toStr?: string | null) {
  const now = new Date();
  // Asia/Karachi is UTC+05:00 with no DST
  const karachiOffsetMs = 5 * 60 * 60 * 1000;
  const karachiNow = new Date(now.getTime() + karachiOffsetMs);

  let startUtc = new Date(
    Date.UTC(karachiNow.getUTCFullYear(), karachiNow.getUTCMonth(), karachiNow.getUTCDate()) -
      karachiOffsetMs
  );
  let endUtc = now;
  let label = "Today (Asia/Karachi)";

  if (range === "weekly") {
    startUtc = new Date(startUtc.getTime() - 6 * 86400000);
    label = "Last 7 Days (Asia/Karachi)";
  } else if (range === "monthly") {
    startUtc = new Date(
      Date.UTC(karachiNow.getUTCFullYear(), karachiNow.getUTCMonth(), 1) - karachiOffsetMs
    );
    label = "This Month (Asia/Karachi)";
  } else if (range === "annual") {
    startUtc = new Date(Date.UTC(karachiNow.getUTCFullYear(), 0, 1) - karachiOffsetMs);
    label = `Year ${karachiNow.getUTCFullYear()} (Asia/Karachi)`;
  } else if (range === "custom" && fromStr && toStr) {
    startUtc = new Date(`${fromStr}T00:00:00+05:00`);
    endUtc = new Date(`${toStr}T23:59:59+05:00`);
    label = `${fromStr} to ${toStr} (Asia/Karachi)`;
  }

  return { startUtc, endUtc, label };
}

export async function GET(request: Request) {
  const session = await getSessionUser();
  if (!session || !canManageCatalogOrSettings(session.role)) {
    return NextResponse.json({ error: "Manager or Owner access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") ?? "monthly";
  const fromStr = searchParams.get("from");
  const toStr = searchParams.get("to");
  const includeDemo = searchParams.get("includeDemo") === "true";
  const format = searchParams.get("format") ?? "json";

  const { startUtc, endUtc, label } = getWindowDates(range, fromStr, toStr);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startUtc, lte: endUtc },
      ...(includeDemo ? {} : { isDemo: false }),
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const validForRevenue = orders.filter((o) => o.status !== "CANCELLED");
  const grossRevenuePKR = validForRevenue.reduce((sum, o) => sum + o.totalPKR, 0);
  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;
  const cancelledCount = orders.filter((o) => o.status === "CANCELLED").length;
  const averageOrderValuePKR =
    validForRevenue.length > 0 ? Math.round(grossRevenuePKR / validForRevenue.length) : 0;

  const dishTotals = new Map<string, { title: string; quantity: number; revenuePKR: number }>();
  for (const order of validForRevenue) {
    for (const item of order.items) {
      const curr = dishTotals.get(item.titleSnapshot) ?? {
        title: item.titleSnapshot,
        quantity: 0,
        revenuePKR: 0,
      };
      curr.quantity += item.quantity;
      curr.revenuePKR += item.lineTotalPKR;
      dishTotals.set(item.titleSnapshot, curr);
    }
  }
  const topDishes = [...dishTotals.values()].sort((a, b) => b.quantity - a.quantity);

  const payload: ReportSummaryPayload = {
    rangeLabel: label,
    generatedAtISO: new Date().toISOString(),
    includeDemo,
    kpis: {
      orderCount: orders.length,
      completedCount,
      cancelledCount,
      grossRevenuePKR,
      averageOrderValuePKR,
    },
    topDishes,
    orders: orders.map((o) => ({
      orderCode: o.orderCode,
      createdAt: o.createdAt.toISOString(),
      customerName: o.customerName,
      orderMode: o.orderMode,
      status: o.status,
      totalPKR: o.totalPKR,
      isDemo: o.isDemo,
    })),
  };

  if (format === "csv") {
    const csv = buildCsvReport(payload);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="alzaika-report-${range}.csv"`,
      },
    });
  }

  if (format === "xlsx") {
    const buffer = await buildXlsxReport(payload);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="alzaika-report-${range}.xlsx"`,
      },
    });
  }

  if (format === "pdf") {
    const buffer = buildPdfReport(payload);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="alzaika-report-${range}.pdf"`,
      },
    });
  }

  return NextResponse.json({ report: payload });
}
