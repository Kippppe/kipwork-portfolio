import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/content";

// 内容を直した日。ビルドのたびに今日の日付になると、検索エンジンに信用されない。
const UPDATED = "2026-12-28";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: UPDATED,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/work`,
      lastModified: UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
