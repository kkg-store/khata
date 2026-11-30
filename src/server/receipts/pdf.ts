import { CanonicalReceiptData } from "@/lib/receipts/canonical";

export interface GenerateReceiptHtmlOptions {
  qrDataUrl?: string;
  watermark?: string;
  language?: "EN" | "UR" | "BILINGUAL";
}

/**
 * Generates standalone, print-ready HTML for PDF rendering with authentic Urdu font shaping.
 * Contract: CONTRACT-006-RECEIPT-SPEC Section 4
 * Palette: Paper (#F6F7F6), Pine (#2C423F), Slate Lines (#DADFDD)
 */
export function generateReceiptPdfHtml(
  receipt: CanonicalReceiptData,
  options: GenerateReceiptHtmlOptions = {}
): string {
  const language = options.language ?? "BILINGUAL";
  const isUrduOnly = language === "UR";
  const isBilingual = language === "BILINGUAL";

  const linesHtml = receipt.lines
    .map(
      (line, idx) => `
    <tr class="item-row ${idx % 2 === 0 ? "even" : "odd"}">
      <td class="col-desc">
        <div class="desc-text">${escapeHtml(line.description)}</div>
      </td>
      <td class="col-qty">${line.quantity} ${escapeHtml(line.unit)}</td>
      <td class="col-rate font-mono">${line.rateFormatted}</td>
      <td class="col-amt font-mono">${line.amountFormatted}</td>
    </tr>
  `
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${isUrduOnly ? "ur" : "en"}" dir="${isUrduOnly ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Receipt ${receipt.number} - ${escapeHtml(receipt.shop.fullName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;800&family=JetBrains+Mono:wght@400;600;700&family=Noto+Naskh+Arabic:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Onest:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 15mm;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: #F6F7F6;
      color: #1E293B;
      font-family: 'Onest', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 11pt;
      line-height: 1.4;
      -webkit-font-smoothing: antialiased;
    }

    .urdu-font {
      font-family: 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif;
      direction: rtl;
    }

    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }

    .container {
      max-width: 190mm;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #DADFDD;
      border-radius: 8px;
      padding: 24px 32px;
    }

    /* Header */
    .header {
      border-bottom: 2px solid #2C423F;
      padding-bottom: 16px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .shop-title {
      font-family: 'Bricolage Grotesque', sans-serif;
      font-size: 20pt;
      font-weight: 800;
      color: #2C423F;
      line-height: 1.1;
      margin-bottom: 4px;
    }

    .shop-meta {
      font-size: 9.5pt;
      color: #64748B;
    }

    .receipt-badge {
      display: inline-block;
      background-color: #2C423F;
      color: #FFFFFF;
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 1px;
      padding: 4px 10px;
      border-radius: 4px;
      text-transform: uppercase;
      text-align: right;
    }

    /* Meta Strip */
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      background-color: #F8FAF9;
      border: 1px solid #DADFDD;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 20px;
    }

    .meta-item .meta-label {
      font-size: 8pt;
      font-weight: 700;
      color: #64748B;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    .meta-item .meta-val {
      font-size: 11pt;
      font-weight: 600;
      color: #1E293B;
    }

    /* Items Table */
    .table-container {
      margin-bottom: 20px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      border-bottom: 1.5px solid #2C423F;
      padding: 8px 10px;
      font-size: 8.5pt;
      font-weight: 700;
      color: #2C423F;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    td {
      padding: 8px 10px;
      font-size: 10pt;
      border-bottom: 1px solid #E2E8F0;
    }

    .col-desc { width: 50%; }
    .col-qty { width: 15%; text-align: center; }
    .col-rate { width: 15%; text-align: right; }
    .col-amt { width: 20%; text-align: right; font-weight: 700; }

    /* Financials Box */
    .summary-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-top: 1.5px solid #DADFDD;
      padding-top: 16px;
      margin-bottom: 24px;
    }

    .words-box {
      max-width: 50%;
    }

    .words-box .words-title {
      font-size: 8pt;
      font-weight: 700;
      color: #64748B;
      text-transform: uppercase;
    }

    .words-box .urdu-words {
      font-family: 'Noto Nastaliq Urdu', serif;
      font-size: 13pt;
      color: #2C423F;
      margin-top: 4px;
      line-height: 1.6;
    }

    .totals-box {
      width: 45%;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
      font-size: 10pt;
    }

    .total-row.grand-total {
      border-top: 1px solid #2C423F;
      margin-top: 6px;
      padding-top: 8px;
      font-size: 12pt;
      font-weight: 800;
      color: #2C423F;
    }

    .total-row.net-balance {
      background-color: #E8F5E9;
      padding: 8px 10px;
      border-radius: 4px;
      margin-top: 8px;
      font-weight: 700;
      color: #1B5E20;
    }

    /* Verification Strip */
    .verification-strip {
      border: 1px dashed #DADFDD;
      border-radius: 6px;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #FDFDFD;
    }

    .verification-text {
      font-size: 8.5pt;
      color: #475569;
    }

    .seal-hash {
      font-family: 'JetBrains Mono', monospace;
      font-size: 7pt;
      color: #64748B;
      word-break: break-all;
      margin-top: 2px;
    }

    /* Print styles */
    @media print {
      body {
        background-color: #FFFFFF;
      }
      .container {
        border: none;
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <div>
        <div class="shop-title">${escapeHtml(receipt.shop.fullName)}</div>
        <div class="shop-meta">
          ${escapeHtml(receipt.shop.address)} • Tel: ${escapeHtml(receipt.shop.phone)}
        </div>
      </div>
      <div style="text-align: right;">
        <span class="receipt-badge">
          ${isUrduOnly ? "ڈیجیٹل رسید" : "Official Digital Receipt"}
        </span>
        <div class="font-mono" style="font-size: 12pt; font-weight: 700; color: #2C423F; margin-top: 6px;">
          ${receipt.number}
        </div>
      </div>
    </div>

    <!-- Metadata Strip -->
    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-label">${isUrduOnly ? "تاریخ اور وقت" : isBilingual ? "Date & Time / تاریخ" : "Date & Time"}</div>
        <div class="meta-val">${receipt.issuedAtFormatted}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">${isUrduOnly ? "خریدار / گاہک" : isBilingual ? "Customer / خریدار" : "Customer"}</div>
        <div class="meta-val">
          ${receipt.customer ? `${escapeHtml(receipt.customer.name)} (${receipt.customer.khataNumber})` : "Counter Customer"}
        </div>
      </div>
    </div>

    <!-- Items Table -->
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th class="col-desc">${isUrduOnly ? "تفصیل" : isBilingual ? "Item / تفصیل" : "Description"}</th>
            <th class="col-qty">${isUrduOnly ? "تعداد" : "Qty"}</th>
            <th class="col-rate">${isUrduOnly ? "قیمت" : "Rate"}</th>
            <th class="col-amt">${isUrduOnly ? "رقم" : "Amount"}</th>
          </tr>
        </thead>
        <tbody>
          ${linesHtml}
        </tbody>
      </table>
    </div>

    <!-- Financial Summary -->
    <div class="summary-grid">
      <div class="words-box">
        <div class="words-title">${isUrduOnly ? "رقم الفاظ میں" : "Amount in Words / رقم الفاظ میں"}</div>
        <div class="urdu-words">${escapeHtml(receipt.amountInUrduWords)}</div>
        ${receipt.supersedesId ? `<div style="font-size: 8pt; color: #B91C1C; margin-top: 8px;"><strong>Note:</strong> This receipt supersedes previous document #${receipt.supersedesId}</div>` : ""}
      </div>
      <div class="totals-box">
        <div class="total-row grand-total">
          <span>${isUrduOnly ? "کل رقم:" : isBilingual ? "Total / کل رقم:" : "Total Amount:"}</span>
          <span class="font-mono">${receipt.amountFormatted}</span>
        </div>
        ${
          receipt.balanceBeforeFormatted
            ? `<div class="total-row">
                 <span style="color: #64748B;">${isUrduOnly ? "سابقہ بقایا:" : "Previous Balance:"}</span>
                 <span class="font-mono">${receipt.balanceBeforeFormatted}</span>
               </div>`
            : ""
        }
        ${
          receipt.balanceAfterFormatted
            ? `<div class="total-row net-balance">
                 <span>${isUrduOnly ? "بقایا ادھار:" : isBilingual ? "Remaining Udhaar / بقایا:" : "Net Remaining Balance:"}</span>
                 <span class="font-mono">${receipt.balanceAfterFormatted}</span>
               </div>`
            : ""
        }
      </div>
    </div>

    <!-- Cryptographic Verification -->
    <div class="verification-strip">
      <div>
        <div class="verification-text">
          <strong>Cryptographically Verified:</strong> Code: <span class="font-mono" style="font-weight: 700; color: #2C423F;">${receipt.verificationCode}</span>
        </div>
        <div class="seal-hash">Hash: ${receipt.contentHash}</div>
        <div style="font-size: 7.5pt; color: #94A3B8; margin-top: 2px;">
          KKGS Khata Digital Ledger • Mathematical zero floating-point precision guaranteed.
        </div>
      </div>
      ${
        options.qrDataUrl
          ? `<div><img src="${options.qrDataUrl}" width="72" height="72" style="border: 1px solid #DADFDD; border-radius: 4px;" alt="QR Code" /></div>`
          : ""
      }
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
