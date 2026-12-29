import type { MetadataRoute } from "next";
import { BRANCHES } from "@/lib/branches";
import { BLOG_POSTS } from "@/lib/blog";
import { getBlogPosts } from "@/lib/db/repository";

export const revalidate = 3600;

/**
 * app/sitemap.ts - Dynamic Sitemap for Lunar Eyewear
 * Official Domain: https://lunareyewear.com
 *
 * Mencakup SEMUA halaman publik yang dapat diindeks:
 *  - Halaman utama & produk
 *  - Semua detail cabang (4 kota)
 *  - Semua artikel blog (termasuk yang dipublikasikan via CMS)
 *  - Halaman informasi & legal
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://lunareyewear.com";


  // ── 1. Core / Pilar Pages ────────────────────────────────────────────
  const corePages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/katalog`,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/softlens`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/start`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/try-on`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/marketplace`,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/promo`,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/cabang`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/quiz`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/photobooth`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/blog`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/testimoni`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/home-service`,
      changeFrequency: "monthly",
      priority: 0.65,
    },
    {
      url: `${baseUrl}/sponsor`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/kebijakan-privasi`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/syarat-ketentuan`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // ── 2. Branch Detail Pages (4 Cabang Resmi) ──────────────────────────
  const branchPages: MetadataRoute.Sitemap = BRANCHES.map((branch) => ({
    url: `${baseUrl}/cabang/${branch.id}`,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  // ── 3. Blog Article Pages ────────────────────────────────────────────
  let publishedPosts = BLOG_POSTS;
  try {
    const livePosts = await getBlogPosts({ onlyPublished: true });
    if (livePosts && livePosts.length > 0) {
      publishedPosts = livePosts as unknown as typeof BLOG_POSTS;
    }
  } catch {}

  const blogPages: MetadataRoute.Sitemap = publishedPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updatedAt || post.publishedAt || undefined,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [...corePages, ...branchPages, ...blogPages];
}
