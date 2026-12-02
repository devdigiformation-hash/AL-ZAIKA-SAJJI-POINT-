import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import { BRAND } from "./constants";
import { formatKarachiDateTime, formatPKR } from "./format";

export interface ReportSummaryPayload {
  rangeLabel: string;
  generatedAtISO: string;
  includeDemo: boolean;
  kpis: {
    orderCount: number;
    completedCount: number;
    cancelledCount: number;
    grossRevenuePKR: number;
    averageOrderValuePKR: number;
  };
  topDishes: Array<{ title: string; quantity: number; revenuePKR: number }>;
  orders: Array<{
    orderCode: string;
    createdAt: string;
    customerName: string;
    orderMode: string;
    status: string;
    totalPKR: number;
    isDemo: boolean;
  }>;
}

export function buildCsvReport(report: ReportSummaryPayload): string {
  const esc = (v: string | number | boolean) =>
    `"${String(v).replace(/"/g, '""')}"`;

  const lines: string[] = [
    `${esc(BRAND.name)} Report,${esc(report.rangeLabel)}`,
    `Generated (Asia/Karachi),${esc(formatKarachiDateTime(report.generatedAtISO))}`,
    `Currency,${BRAND.currency},Timezone,${BRAND.timezone},Includes Demo,${report.includeDemo}`,
    "",
    "KPI,Value",
    `Total Orders,${report.kpis.orderCount}`,
    `Completed Orders,${report.kpis.completedCount}`,
    `Cancelled Orders,${report.kpis.cancelledCount}`,
    `Gross Revenue (PKR),${report.kpis.grossRevenuePKR}`,
    `Average Order Value (PKR),${report.kpis.averageOrderValuePKR}`,
    "",
    "Top Dish,Quantity Sold,Revenue (PKR)",
    ...report.topDishes.map((d) => `${esc(d.title)},${d.quantity},${d.revenuePKR}`),
    "",
    "Order Code,Date (Asia/Karachi),Customer,Mode,Status,Total (PKR),Demo",
    ...report.orders.map((o) =>
      [
        esc(o.orderCode),
        esc(formatKarachiDateTime(o.createdAt)),
        esc(o.customerName),
        esc(o.orderMode),
        esc(o.status),
        o.totalPKR,
        o.isDemo,
      ].join(",")
    ),
  ];
  return lines.join("\n");
}

export async function buildXlsxReport(report: ReportSummaryPayload): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = BRAND.name;
  workbook.created = new Date();

  const summarySheet = workbook.addWorksheet("Summary");
  summarySheet.addRow([BRAND.name, "Sales & Operations Report"]);
  summarySheet.addRow(["Range", report.rangeLabel]);
  summarySheet.addRow(["Generated (Asia/Karachi)", formatKarachiDateTime(report.generatedAtISO)]);
  summarySheet.addRow(["Includes Demo Data", report.includeDemo ? "YES" : "NO (Live Only)"]);
  summarySheet.addRow([]);
  summarySheet.addRow(["Metric", "Value"]);
  summarySheet.addRow(["Total Orders", report.kpis.orderCount]);
  summarySheet.addRow(["Completed Orders", report.kpis.completedCount]);
  summarySheet.addRow(["Cancelled Orders", report.kpis.cancelledCount]);
  summarySheet.addRow(["Gross Revenue (PKR)", report.kpis.grossRevenuePKR]);
  summarySheet.addRow(["Average Order Value (PKR)", report.kpis.averageOrderValuePKR]);
  summarySheet.addRow([]);
  summarySheet.addRow(["Top Dishes", "Quantity", "Revenue (PKR)"]);
  for (const dish of report.topDishes) {
    summarySheet.addRow([dish.title, dish.quantity, dish.revenuePKR]);
  }
  summarySheet.columns = [{ width: 32 }, { width: 22 }, { width: 20 }];

  const ordersSheet = workbook.addWorksheet("Orders");
  ordersSheet.addRow(["Order Code", "Date (Asia/Karachi)", "Customer", "Mode", "Status", "Total (PKR)", "Demo"]);
  for (const order of report.orders) {
    ordersSheet.addRow([
      order.orderCode,
      formatKarachiDateTime(order.createdAt),
      order.customerName,
      order.orderMode,
      order.status,
      order.totalPKR,
      order.isDemo ? "DEMO" : "LIVE",
    ]);
  }
  ordersSheet.columns = [
    { width: 20 },
    { width: 26 },
    { width: 24 },
    { width: 14 },
    { width: 14 },
    { width: 16 },
    { width: 10 },
  ];

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export function buildPdfReport(report: ReportSummaryPayload): Buffer {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  let y = 48;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(`${BRAND.name} — Sales & Operations Report`, 40, y);
  y += 20;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Range: ${report.rangeLabel}   |   Timezone: ${BRAND.timezone}   |   Currency: ${BRAND.currency}`, 40, y);
  y += 14;
  doc.text(`Generated: ${formatKarachiDateTime(report.generatedAtISO)}   |   Demo Filter: ${report.includeDemo ? "Included" : "Excluded (Live Only)"}`, 40, y);
  y += 24;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Key Performance Indicators", 40, y);
  y += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const kpiRows = [
    `Orders: ${report.kpis.orderCount} (Completed: ${report.kpis.completedCount}, Cancelled: ${report.kpis.cancelledCount})`,
    `Gross Revenue: ${formatPKR(report.kpis.grossRevenuePKR)}`,
    `Average Order Value: ${formatPKR(report.kpis.averageOrderValuePKR)}`,
  ];
  for (const line of kpiRows) {
    doc.text(line, 40, y);
    y += 15;
  }

  y += 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Top Dishes", 40, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  if (report.topDishes.length === 0) {
    doc.text("No matching dish sales in this date window.", 40, y);
    y += 15;
  } else {
    for (const d of report.topDishes.slice(0, 10)) {
      doc.text(`• ${d.title} — Qty: ${d.quantity} — ${formatPKR(d.revenuePKR)}`, 44, y);
      y += 14;
    }
  }

  y += 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`Orders (${report.orders.length})`, 40, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  for (const o of report.orders.slice(0, 28)) {
    if (y > 780) {
      doc.addPage();
      y = 48;
    }
    doc.text(
      `${o.orderCode}  |  ${formatKarachiDateTime(o.createdAt)}  |  ${o.customerName}  |  ${o.status}  |  ${formatPKR(o.totalPKR)}${o.isDemo ? " [DEMO]" : ""}`,
      40,
      y
    );
    y += 13;
  }

  const out = doc.output("arraybuffer");
  return Buffer.from(out);
}
