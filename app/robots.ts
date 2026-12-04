import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// output: 'export' → gerado no build como out/robots.txt. Sem `host` (diretiva só do Yandex).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
