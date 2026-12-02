import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://khata.kkgs.pk";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/ur", "/privacy", "/terms", "/cookies", "/data-deletion"],
        disallow: ["/app/", "/me/", "/admin/", "/api/", "/r/", "/verify/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
