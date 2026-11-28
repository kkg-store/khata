import { formatPaisaToPkr } from "@/lib/money";

export interface ThermalReceiptItem {
  name: string;
  urduName?: string | null;
  quantityMilli: number;
  unit: string;
  unitPricePaisa: bigint | number;
  lineTotalPaisa: bigint | number;
}

export interface ThermalReceiptData {
  storeName: string;
  storeFullName?: string;
  storePhone?: string;
  storeAddress?: string;
  tagline?: string;
  receiptNumber: string;
  date: Date | string;
  cashierName: string;
  customerName?: string | null;
  customerPhone?: string | null;
  khataNumber?: string | null;
  items: ThermalReceiptItem[];
  subtotalPaisa: bigint | number;
  discountPaisa?: bigint | number;
  deliveryFeePaisa?: bigint | number;
  totalPaisa: bigint | number;
  paymentMethod: string;
  paidAmountPaisa?: bigint | number;
  changePaisa?: bigint | number;
  previousBalancePaisa?: bigint | number;
  newBalancePaisa?: bigint | number;
  paperWidthMm?: 58 | 80;
  thermalFooterUrdu?: string;
}

function formatUnitQty(milli: number, unit: string): string {
  if (unit === "KG" || unit === "LITRE") {
    const val = milli / 1000;
    return `${Number.isInteger(val) ? val.toString() : parseFloat(val.toFixed(2))} ${unit.toLowerCase()}`;
  }
  if (unit === "GRAM") {
    return `${milli} g`;
  }
  return `${(milli / 1000).toFixed(0)} ${unit.toLowerCase()}`;
}

export function generateEscPosBuffer(data: ThermalReceiptData): Uint8Array {
  const bytes: number[] = [];

  // ESC/POS Commands
  const ESC = 0x1b;
  const GS = 0x1d;

  // Init printer
  bytes.push(ESC, 0x40);

  // Align Center
  bytes.push(ESC, 0x61, 1);
  // Double height & double width for header
  bytes.push(GS, 0x21, 0x11);
  const storeTitle = `${data.storeName}\n`;
  for (let i = 0; i < storeTitle.length; i++) {
    bytes.push(storeTitle.charCodeAt(i));
  }

  // Normal text
  bytes.push(GS, 0x21, 0x00);
  if (data.storePhone) {
    const phone = `Tel: ${data.storePhone}\n`;
    for (let i = 0; i < phone.length; i++) bytes.push(phone.charCodeAt(i));
  }
  if (data.storeAddress) {
    const addr = `${data.storeAddress}\n`;
    for (let i = 0; i < addr.length; i++) bytes.push(addr.charCodeAt(i));
  }

  // Divider line
  const width = (data.paperWidthMm || 58) === 80 ? 46 : 32;
  const divider = "-".repeat(width) + "\n";
  for (let i = 0; i < divider.length; i++) bytes.push(divider.charCodeAt(i));

  // Align Left
  bytes.push(ESC, 0x61, 0);

  const billInfo = `Bill #: ${data.receiptNumber}\nDate: ${new Date(data.date).toLocaleString("en-PK")}\nOperator: ${data.cashierName}\n`;
  for (let i = 0; i < billInfo.length; i++) bytes.push(billInfo.charCodeAt(i));

  if (data.customerName) {
    const cust = `Customer: ${data.customerName}${data.khataNumber ? ` (${data.khataNumber})` : ""}\n`;
    for (let i = 0; i < cust.length; i++) bytes.push(cust.charCodeAt(i));
  }

  for (let i = 0; i < divider.length; i++) bytes.push(divider.charCodeAt(i));

  // Items table
  data.items.forEach((item) => {
    const qtyStr = formatUnitQty(item.quantityMilli, item.unit);
    const priceStr = formatPaisaToPkr(item.lineTotalPaisa);
    const nameLine = `${item.name}\n`;
    for (let i = 0; i < nameLine.length; i++) bytes.push(nameLine.charCodeAt(i));

    const detailLine = `  ${qtyStr} x ${formatPaisaToPkr(item.unitPricePaisa)}`;
    const pad = Math.max(1, width - detailLine.length - priceStr.length);
    const line = detailLine + " ".repeat(pad) + priceStr + "\n";
    for (let i = 0; i < line.length; i++) bytes.push(line.charCodeAt(i));
  });

  for (let i = 0; i < divider.length; i++) bytes.push(divider.charCodeAt(i));

  // Totals
  const totalStr = formatPaisaToPkr(data.totalPaisa);
  const totalLine = `TOTAL: ${totalStr}\n`;
  // Bold on
  bytes.push(ESC, 0x45, 1);
  for (let i = 0; i < totalLine.length; i++) bytes.push(totalLine.charCodeAt(i));
  // Bold off
  bytes.push(ESC, 0x45, 0);

  const payLine = `Paid via: ${data.paymentMethod}\n`;
  for (let i = 0; i < payLine.length; i++) bytes.push(payLine.charCodeAt(i));

  if (data.newBalancePaisa !== undefined && data.newBalancePaisa !== null) {
    const balLine = `New Khata Balance: ${formatPaisaToPkr(data.newBalancePaisa)}\n`;
    for (let i = 0; i < balLine.length; i++) bytes.push(balLine.charCodeAt(i));
  }

  // Footer Center
  bytes.push(ESC, 0x61, 1);
  for (let i = 0; i < divider.length; i++) bytes.push(divider.charCodeAt(i));

  const footer = `${data.thermalFooterUrdu || "Thank you for shopping with us!"}\n`;
  for (let i = 0; i < footer.length; i++) bytes.push(footer.charCodeAt(i));

  // Feed 4 lines and paper cut
  bytes.push(ESC, 0x64, 4);
  bytes.push(GS, 0x56, 0x41, 0x00);

  return new Uint8Array(bytes);
}

export function renderPrintableReceiptHtml(data: ThermalReceiptData): string {
  const is80mm = (data.paperWidthMm || 58) === 80;
  const widthPx = is80mm ? "300px" : "220px";

  return `
    <div style="font-family: 'Courier New', monospace; width: ${widthPx}; margin: 0 auto; padding: 8px; color: #000; font-size: 12px; line-height: 1.3;">
      <div style="text-align: center; margin-bottom: 8px;">
        <h2 style="font-size: 16px; margin: 0; font-weight: bold;">${data.storeName}</h2>
        ${data.storeFullName ? `<div style="font-size: 11px;">${data.storeFullName}</div>` : ""}
        ${data.storePhone ? `<div style="font-size: 11px;">Tel: ${data.storePhone}</div>` : ""}
        ${data.storeAddress ? `<div style="font-size: 10px;">${data.storeAddress}</div>` : ""}
      </div>
      <div style="border-top: 1px dashed #000; margin: 4px 0;"></div>
      <div style="font-size: 11px;">
        <div><strong>Bill #:</strong> ${data.receiptNumber}</div>
        <div><strong>Date:</strong> ${new Date(data.date).toLocaleString("en-PK")}</div>
        <div><strong>Cashier:</strong> ${data.cashierName}</div>
        ${data.customerName ? `<div><strong>Customer:</strong> ${data.customerName} ${data.khataNumber ? `(${data.khataNumber})` : ""}</div>` : ""}
      </div>
      <div style="border-top: 1px dashed #000; margin: 4px 0;"></div>
      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <thead>
          <tr style="border-bottom: 1px solid #000; text-align: left;">
            <th style="padding: 2px 0;">Item</th>
            <th style="padding: 2px 0; text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${data.items
            .map(
              (item) => `
            <tr>
              <td style="padding: 2px 0;">
                <div>${item.name}</div>
                <div style="font-size: 9px; color: #333;">${formatUnitQty(item.quantityMilli, item.unit)} @ ${formatPaisaToPkr(item.unitPricePaisa)}</div>
              </td>
              <td style="padding: 2px 0; text-align: right; vertical-align: top;">
                ${formatPaisaToPkr(item.lineTotalPaisa)}
              </td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
      <div style="border-top: 1px dashed #000; margin: 4px 0;"></div>
      <div style="font-size: 11px;">
        <div style="display: flex; justify-content: space-between;">
          <span>Subtotal:</span>
          <span>${formatPaisaToPkr(data.subtotalPaisa)}</span>
        </div>
        ${
          data.discountPaisa && BigInt(data.discountPaisa) > 0n
            ? `
          <div style="display: flex; justify-content: space-between; color: #047857;">
            <span>Discount:</span>
            <span>-${formatPaisaToPkr(data.discountPaisa)}</span>
          </div>
        `
            : ""
        }
        ${
          data.deliveryFeePaisa && BigInt(data.deliveryFeePaisa) > 0n
            ? `
          <div style="display: flex; justify-content: space-between;">
            <span>Delivery:</span>
            <span>${formatPaisaToPkr(data.deliveryFeePaisa)}</span>
          </div>
        `
            : ""
        }
        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 14px; margin-top: 4px; border-top: 1px solid #000; padding-top: 2px;">
          <span>TOTAL:</span>
          <span>${formatPaisaToPkr(data.totalPaisa)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 10px; margin-top: 2px;">
          <span>Payment:</span>
          <span>${data.paymentMethod}</span>
        </div>
        ${
          data.newBalancePaisa !== undefined && data.newBalancePaisa !== null
            ? `
          <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; margin-top: 4px; background: #eee; padding: 2px 4px;">
            <span>Ledger Khata:</span>
            <span>${formatPaisaToPkr(data.newBalancePaisa)}</span>
          </div>
        `
            : ""
        }
      </div>
      <div style="border-top: 1px dashed #000; margin: 8px 0 4px 0;"></div>
      <div style="text-align: center; font-size: 11px; direction: rtl; font-family: sans-serif; font-weight: 500;">
        ${data.thermalFooterUrdu || "تشریف آوری کا شکریہ — کامران کریانہ جنرل اسٹور"}
      </div>
      <div style="text-align: center; font-size: 8px; margin-top: 4px; color: #555;">
        Powered by KKGS Khata
      </div>
    </div>
  `;
}
