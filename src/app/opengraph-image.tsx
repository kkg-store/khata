import { ImageResponse } from "next/og";

export const alt = "KKGS Khata — Your shop's khata, finally in order";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F6F7F6",
          color: "#2C423F",
          padding: "64px",
          border: "12px solid #2C423F",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              backgroundColor: "#FFFFFF",
              border: "3px solid #2C423F",
              padding: "12px 24px",
              fontSize: "24px",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            <span>KHATA, BUT BETTER</span>
          </div>
          <div
            style={{
              display: "flex",
              gap: "8px",
            }}
          >
            <div style={{ width: "24px", height: "24px", backgroundColor: "#2C423F" }} />
            <div style={{ width: "24px", height: "24px", backgroundColor: "#2F7A5C" }} />
            <div style={{ width: "24px", height: "24px", backgroundColor: "#B8923A" }} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#2C423F",
            }}
          >
            Your shop&apos;s khata, finally in order.
          </div>
          <div
            style={{
              fontSize: "30px",
              color: "#4C5B61",
              lineHeight: 1.35,
            }}
          >
            Digital udhaar ledger, counter POS, automated reminders, and receipts in English and Urdu.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #DADFDD",
            paddingTop: "24px",
            fontSize: "24px",
            fontWeight: 600,
            color: "#4C5B61",
          }}
        >
          <span>KKGS Khata — Kamran Karyana General Store</span>
          <span style={{ color: "#2F7A5C" }}>Android APK &amp; Web App</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
