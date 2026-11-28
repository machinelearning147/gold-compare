import {
  buildMetricRows,
  buildScenarioColumns,
  computeInsights,
} from "@/lib/comparison";
import { formatComparisonCell, formatMoneyExport } from "@/lib/formatCells";
import { formatGrams, formatPercent } from "@/lib/currency";
import type { GlobalSettings, PricingScenario } from "@/types";

type JsPdfWithTable = import("jspdf").jsPDF & {
  lastAutoTable?: { finalY: number };
};

export async function downloadComparisonPdf(
  global: GlobalSettings,
  scenarios: PricingScenario[],
): Promise<void> {
  if (scenarios.length === 0) return;

  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.default;

  const columns = buildScenarioColumns(global, scenarios);
  const metricRows = buildMetricRows(columns);
  const insights = computeInsights(columns);

  const landscape = columns.length > 2;
  const doc = new jsPDF({
    orientation: landscape ? "landscape" : "portrait",
    unit: "mm",
    format: "a4",
  }) as JsPdfWithTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Gold jewellery price comparison", margin, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(70, 70, 70);
  const meta = [
    `Weight: ${formatGrams(global.weightGrams)}`,
    `GST: ${formatPercent(global.gstPercent)}`,
    `Currency: ${global.currency}`,
    global.referenceGoldRatePerGram != null
      ? `Common gold rate: ${formatMoneyExport(global.referenceGoldRatePerGram, global.currency)}/g`
      : null,
  ]
    .filter(Boolean)
    .join("  ·  ");
  doc.text(meta, margin, 20, { maxWidth: pageWidth - margin * 2 });
  doc.setTextColor(0, 0, 0);

  const head = [["Metric", ...columns.map((c) => c.scenario.name)]];
  const body = metricRows.map((row) => [
    row.hint ? `${row.label}*` : row.label,
    ...row.values.map((v) => formatComparisonCell(row.key, v, global.currency, true)),
  ]);

  autoTable(doc, {
    head,
    body,
    startY: 24,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: landscape ? 7.5 : 8.5,
      cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
      lineColor: [220, 218, 214],
      lineWidth: 0.1,
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: [26, 24, 20],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "right",
    },
    columnStyles: {
      0: { halign: "left", fontStyle: "bold", cellWidth: landscape ? 44 : 52 },
    },
    alternateRowStyles: { fillColor: [248, 247, 244] },
    margin: { top: 24, left: margin, right: margin, bottom: 16 },
    didParseCell(data) {
      if (data.section !== "body" || data.column.index === 0) return;
      const rowIndex = data.row.index;
      const colIndex = data.column.index - 1;
      const row = metricRows[rowIndex];
      if (row?.lowestIndex === colIndex && columns.length > 1) {
        data.cell.styles.fillColor = [220, 252, 231];
        data.cell.styles.fontStyle = "bold";
      }
      data.cell.styles.halign = "right";
    },
    didDrawPage() {
      const h = doc.internal.pageSize.getHeight();
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(130, 130, 130);
      doc.text(
        `Gold Compare · ${new Date().toLocaleDateString("en-IN")}`,
        margin,
        h - 6,
      );
      doc.text(
        `Page ${doc.getNumberOfPages()}`,
        pageWidth - margin,
        h - 6,
        { align: "right" },
      );
      doc.setTextColor(0, 0, 0);
    },
  });

  let y = (doc.lastAutoTable?.finalY ?? 24) + 8;
  const footnotes = metricRows.filter((r) => r.hint).map((r) => `* ${r.label}: ${r.hint}`);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Insights", margin, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  const bullets: string[] = [];
  if (insights.lowestFinalPrice) {
    bullets.push(
      `Lowest final price: ${insights.lowestFinalPrice.name} (${formatMoneyExport(insights.lowestFinalPrice.value, global.currency)})`,
    );
  }
  if (insights.priceSpread > 0) {
    bullets.push(`Price spread: ${formatMoneyExport(insights.priceSpread, global.currency)}`);
  }
  if (insights.savingsVsMostExpensive) {
    bullets.push(
      `Potential savings vs highest price: up to ${formatMoneyExport(insights.savingsVsMostExpensive.amount, global.currency)} (${insights.savingsVsMostExpensive.cheapestName})`,
    );
  }
  bullets.push(
    "Normalized 10g figures are estimates for comparing structures across weights, not jeweller quotations.",
  );

  for (const line of bullets) {
    const wrapped = doc.splitTextToSize(`• ${line}`, pageWidth - margin * 2) as string[];
    for (const part of wrapped) {
      if (y > doc.internal.pageSize.getHeight() - 14) {
        doc.addPage();
        y = 16;
      }
      doc.text(part, margin, y);
      y += 4.2;
    }
  }

  if (footnotes.length > 0) {
    y += 3;
    doc.setFontSize(7.5);
    doc.setTextColor(90, 90, 90);
    for (const note of footnotes) {
      const wrapped = doc.splitTextToSize(note, pageWidth - margin * 2) as string[];
      for (const part of wrapped) {
        if (y > doc.internal.pageSize.getHeight() - 14) {
          doc.addPage();
          y = 16;
        }
        doc.text(part, margin, y);
        y += 3.8;
      }
    }
  }

  doc.save("gold-compare.pdf");
}