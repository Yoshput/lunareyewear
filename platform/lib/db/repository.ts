import fs from "fs";
import path from "path";
import { CATALOG_COLLECTIONS } from "@/lib/catalog";
import { SOFTLENS_SERIES_LIST } from "@/lib/softlens";
import { BLOG_POSTS } from "@/lib/blog";
import { BRANCHES } from "@/lib/branches";
import { hashPassword } from "@/lib/auth/passwords";
import { readStore, writeStore } from "./storage";
import { randomUUID } from "node:crypto";
import { readData, mutateData } from "./atomic";
import {
  AdminUser,
  AdminSession,
  AuditLog,
  FrameItem,
  SoftlensItem,
  BlogPostItem,
  MediaFile,
  WebsiteSettings,
  PromoItem,
  PromoPopupSettings,
  PromoCategory,
  PromoStatus,
} from "./types";
import { isPromoActive, slugify, DEFAULT_PROMO_POPUP_SETTINGS } from "@/lib/promo";

// =============================================================================
// SEEDING HELPERS
// =============================================================================

function loadManifestSync(): any[] {
  try {
    const manifestPath = path.join(process.cwd(), "public", "glasses", "manifest.json");
    if (fs.existsSync(manifestPath)) {
      const raw = fs.readFileSync(manifestPath, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn("Failed to read manifest.json for seeding:", err);
  }
  return [];
}

export async function seedInitialDataIfNeeded() {
  // Static generation may read the catalog, but must not seed or migrate a live store.
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  // 1. Seed Frames
  const existingFrames = await readStore<FrameItem[]>("frames", []);
  if (!existingFrames || existingFrames.length === 0) {
    const manifest = loadManifestSync();
    const manifestMap = new Map<string, any>();
    manifest.forEach((m) => {
      if (m.id) manifestMap.set(m.id, m);
    });

    const seededFrames: FrameItem[] = [];
    let order = 0;

    for (const col of CATALOG_COLLECTIONS) {
      for (const item of col.items) {
        order++;
        const matchedManifest = item.glassesId ? manifestMap.get(item.glassesId) : undefined;

        seededFrames.push({
          id: item.id,
          sku: item.sku || `SKU-${item.id.toUpperCase()}`,
          name: item.name,
          collection: item.collection,
          shape: item.shape,
          material: item.material,
          dimensions: item.dimensions,
          colors: item.colors || [],
          price: item.price,
          priceRange: item.priceRange,
          priceIncludesLens: item.priceIncludesLens,
          image: item.image,
          coverImage: item.coverImage,
          images: item.images || [item.image],
          lifestyleImages: item.lifestyleImages || [],
          posterImages: item.posterImages || [],
          specsImage: item.specsImage,
          arAssetId: item.arAssetId,
          glassesId: item.glassesId,
          fitWidthRatio: matchedManifest?.fitWidthRatio ?? undefined,
          ipdScaleRef: matchedManifest?.ipdScaleRef ?? undefined,
          model3D: matchedManifest?.model3D ?? undefined,
          recommendedFor: item.recommendedFor || [],
          description: item.description,
          style: item.style,
          isPublished: true,
          sortOrder: order,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
    }
    await writeStore("frames", seededFrames);
  }

  // 2. Seed Softlens
  const existingSoftlens = await readStore<SoftlensItem[]>("softlens", []);
  if (!existingSoftlens || existingSoftlens.length === 0) {
    const seededSoftlens: SoftlensItem[] = SOFTLENS_SERIES_LIST.map((series, idx) => ({
      id: series.id,
      name: series.name,
      brand: series.brand,
      category: series.category,
      type: series.type,
      colorFamily: series.colorFamily,
      coverImage: series.coverImage,
      description: series.description,
      specs: series.specs || [],
      diameter: series.diameter,
      waterContent: series.waterContent,
      usageDuration: series.usageDuration,
      volume: series.volume,
      isAccessory: series.isAccessory || false,
      basePrice: series.basePrice,
      basePriceFormatted: series.basePriceFormatted,
      hasPriceRange: series.hasPriceRange,
      maxPrice: series.maxPrice,
      maxPriceFormatted: series.maxPriceFormatted,
      badgeText: series.badgeText,
      variants: series.variants || [],
      isPublished: true,
      sortOrder: idx + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    await writeStore("softlens", seededSoftlens);
  }

  // 3. Seed Blog
  const existingBlog = await readStore<BlogPostItem[]>("blog", []);
  if (!existingBlog || existingBlog.length === 0) {
    const seededBlog: BlogPostItem[] = BLOG_POSTS.map((post) => ({
      slug: post.slug,
      title: post.title,
      category: post.category,
      excerpt: post.excerpt,
      coverImage: post.coverImage,
      videoUrl: post.videoUrl,
      content: post.content,
      author: post.author || "Tim Lunar Eyewear",
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      readingTime: post.readingTime || 1,
      relatedCabang: post.relatedCabang,
      status: "published",
      seoTitle: `${post.title} | Blog Lunar Eyewear`,
      seoDescription: post.excerpt,
      createdAt: post.publishedAt,
    }));
    await writeStore("blog", seededBlog);
  }

  // 4. Seed Website Settings
  const existingSettings = await readStore<WebsiteSettings | null>("settings", null);
  if (!existingSettings) {
    const defaultSettings: WebsiteSettings = {
      heroHeadline: "Untuk Setiap\nCerita Matamu",
      heroSubheadline: "Optik Modern & Terjangkau · Melayani Seluruh Indonesia & Mancanegara",
      heroCtaText: "Coba AR Try-On",
      heroCtaLink: "/try-on",
      branches: BRANCHES,
      globalSeoTitle: "Lunar Eyewear | Optik Modern & Terjangkau",
      globalSeoDescription:
        "Lihat lebih jernih, tampil lebih berkarakter. Koleksi frame kacamata modern, softlens, periksa mata, dan AR Try-On Lunar Eyewear untuk seluruh Indonesia dan mancanegara.",
      contactPhone: "6285258687315",
      contactWhatsapp: "6285258687315",
      instagramUrl: "https://www.instagram.com/lunareyewear.co/",
      shopeeUrl: "https://wa.me/6285258687315",
      updatedAt: new Date().toISOString(),
    };
    await writeStore("settings", defaultSettings);
  }

  // Account initialization is independent of catalog reads.

  // 6. Seed Media Library initially from catalog assets
  const existingMedia = await readStore<MediaFile[]>("media", []);
  if (!existingMedia || existingMedia.length === 0) {
    const mediaMap = new Map<string, MediaFile>();

    const addAsset = (url: string, name: string, category: string) => {
      if (!url || mediaMap.has(url)) return;
      const id = `med-${Math.abs(hashString(url))}`;
      mediaMap.set(url, {
        id,
        name: name || path.basename(url),
        url,
        sizeBytes: 0,
        mimeType: url.endsWith(".webp")
          ? "image/webp"
          : url.endsWith(".png")
          ? "image/png"
          : "image/jpeg",
        altText: name,
        category,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    };

    // Scan frames
    for (const col of CATALOG_COLLECTIONS) {
      if (col.coverImage) addAsset(col.coverImage, col.title, "katalog-frame");
      for (const item of col.items) {
        if (item.image) addAsset(item.image, item.name, "katalog-frame");
        for (const img of item.images || []) addAsset(img, item.name, "katalog-frame");
      }
    }

    // Scan softlens
    for (const series of SOFTLENS_SERIES_LIST) {
      if (series.coverImage) addAsset(series.coverImage, series.name, "softlens");
      for (const v of series.variants || []) {
        if (v.image) addAsset(v.image, `${series.name} - ${v.name}`, "softlens");
      }
    }

    // Scan blog
    for (const post of BLOG_POSTS) {
      if (post.coverImage) addAsset(post.coverImage, post.title, "blog");
    }

    await writeStore("media", Array.from(mediaMap.values()));
  }

  // 7. Initialize empty promo list & popup settings for Lunar Eyewear Tegal (owner manages promos via Admin CMS)
  const existingPromos = await readStore<PromoItem[] | null>("promos", null);
  if (existingPromos === null) {
    await writeStore("promos", []);
    const defaultPopupSettings: PromoPopupSettings = {
      enabled: false,
      featuredPromoId: undefined,
      frequency: "once-per-session",
      delayMs: 1500,
      layout: "image-left",
      updatedAt: new Date().toISOString(),
      updatedBy: "Owner Lunar Eyewear",
    };
    await writeStore("promo-settings", defaultPopupSettings);
  }
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}

// =============================================================================
// REPOSITORY METHODS: FRAMES
// =============================================================================

export async function getFrames(options?: { onlyPublished?: boolean; search?: string; shape?: string }): Promise<FrameItem[]> {
  await seedInitialDataIfNeeded();
  let items = await readStore<FrameItem[]>("frames", []);

  if (options?.onlyPublished) {
    items = items.filter((item) => item.isPublished);
  }

  if (options?.shape && options.shape !== "all") {
    items = items.filter((item) => item.shape.toLowerCase() === options.shape!.toLowerCase());
  }

  if (options?.search) {
    const q = options.search.toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.collection.toLowerCase().includes(q) ||
        (item.sku && item.sku.toLowerCase().includes(q))
    );
  }

  return items.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getFrameById(id: string): Promise<FrameItem | null> {
  const frames = await getFrames();
  return frames.find((f) => f.id === id) || null;
}

export async function saveFrame(frame: FrameItem): Promise<FrameItem> {
  await seedInitialDataIfNeeded();
  const frames = await readStore<FrameItem[]>("frames", []);
  const index = frames.findIndex((f) => f.id === frame.id);

  frame.updatedAt = new Date().toISOString();

  if (index >= 0) {
    frames[index] = { ...frames[index], ...frame };
  } else {
    frame.createdAt = new Date().toISOString();
    frames.push(frame);
  }

  await writeStore("frames", frames);
  await syncManifestWithFrames(frames);
  return frame;
}

export async function deleteFrame(id: string): Promise<boolean> {
  await seedInitialDataIfNeeded();
  const frames = await readStore<FrameItem[]>("frames", []);
  const filtered = frames.filter((f) => f.id !== id);
  if (filtered.length === frames.length) return false;

  await writeStore("frames", filtered);
  await syncManifestWithFrames(filtered);
  return true;
}

/**
 * Synchronize AR Try-On manifest.json with frame catalog changes.
 * Ensures AR try-on camera never experiences broken assets or missing references.
 */
async function syncManifestWithFrames(frames: FrameItem[]) {
  try {
    const manifestPath = path.join(process.cwd(), "public", "glasses", "manifest.json");
    if (!fs.existsSync(manifestPath)) return;

    const currentManifest: any[] = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    const manifestMap = new Map<string, any>();
    currentManifest.forEach((item) => {
      if (item.id) manifestMap.set(item.id, item);
    });

    // Update manifest entries from frames that have glassesId
    for (const frame of frames) {
      if (frame.glassesId && manifestMap.has(frame.glassesId)) {
        const existing = manifestMap.get(frame.glassesId);
        if (frame.fitWidthRatio !== undefined) existing.fitWidthRatio = frame.fitWidthRatio;
        if (frame.ipdScaleRef !== undefined) existing.ipdScaleRef = frame.ipdScaleRef;
        if (frame.model3D) existing.model3D = frame.model3D;
        if (frame.recommendedFor) existing.recommendedFor = frame.recommendedFor;
        manifestMap.set(frame.glassesId, existing);
      }
    }

    fs.writeFileSync(manifestPath, JSON.stringify(Array.from(manifestMap.values()), null, 2), "utf-8");
  } catch (err) {
    console.warn("Could not sync manifest.json:", err);
  }
}

// =============================================================================
// REPOSITORY METHODS: SOFTLENS
// =============================================================================

export async function getSoftlens(options?: { onlyPublished?: boolean; search?: string; category?: string }): Promise<SoftlensItem[]> {
  await seedInitialDataIfNeeded();
  let items = await readStore<SoftlensItem[]>("softlens", []);

  if (options?.onlyPublished) {
    items = items.filter((item) => item.isPublished);
  }

  if (options?.category && options.category !== "all") {
    items = items.filter((item) => item.category === options.category);
  }

  if (options?.search) {
    const q = options.search.toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.brand && item.brand.toLowerCase().includes(q)) ||
        item.variants.some((v) => v.name.toLowerCase().includes(q))
    );
  }

  return items.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getSoftlensById(id: string): Promise<SoftlensItem | null> {
  const items = await getSoftlens();
  return items.find((item) => item.id === id) || null;
}

export async function saveSoftlens(item: SoftlensItem): Promise<SoftlensItem> {
  await seedInitialDataIfNeeded();
  const items = await readStore<SoftlensItem[]>("softlens", []);
  const index = items.findIndex((i) => i.id === item.id);

  item.updatedAt = new Date().toISOString();
  item.basePriceFormatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(item.basePrice);

  if (item.maxPrice) {
    item.maxPriceFormatted = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(item.maxPrice);
  }

  if (index >= 0) {
    items[index] = { ...items[index], ...item };
  } else {
    item.createdAt = new Date().toISOString();
    items.push(item);
  }

  await writeStore("softlens", items);
  return item;
}

export async function deleteSoftlens(id: string): Promise<boolean> {
  await seedInitialDataIfNeeded();
  const items = await readStore<SoftlensItem[]>("softlens", []);
  const filtered = items.filter((i) => i.id !== id);
  if (filtered.length === items.length) return false;

  await writeStore("softlens", filtered);
  return true;
}

// =============================================================================
// REPOSITORY METHODS: BLOG
// =============================================================================

export async function getBlogPosts(options?: { onlyPublished?: boolean; category?: string; search?: string }): Promise<BlogPostItem[]> {
  await seedInitialDataIfNeeded();
  let items = await readStore<BlogPostItem[]>("blog", []);

  if (options?.onlyPublished) {
    items = items.filter((p) => p.status === "published");
  }

  if (options?.category && options.category !== "all") {
    items = items.filter((p) => p.category === options.category);
  }

  if (options?.search) {
    const q = options.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)
    );
  }

  return items.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostItem | null> {
  const posts = await getBlogPosts();
  return posts.find((p) => p.slug === slug) || null;
}

export function calculateReadingTime(content: string): number {
  const words = content
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
  return Math.max(1, Math.ceil(words / 200));
}

export async function saveBlogPost(post: BlogPostItem): Promise<BlogPostItem> {
  await seedInitialDataIfNeeded();
  const posts = await readStore<BlogPostItem[]>("blog", []);
  const index = posts.findIndex((p) => p.slug === post.slug);

  post.updatedAt = new Date().toISOString();
  post.readingTime = calculateReadingTime(post.content);

  if (index >= 0) {
    posts[index] = { ...posts[index], ...post };
  } else {
    post.createdAt = post.createdAt || new Date().toISOString();
    posts.push(post);
  }

  await writeStore("blog", posts);
  return post;
}

export async function deleteBlogPost(slug: string): Promise<boolean> {
  await seedInitialDataIfNeeded();
  const posts = await readStore<BlogPostItem[]>("blog", []);
  const filtered = posts.filter((p) => p.slug !== slug);
  if (filtered.length === posts.length) return false;

  await writeStore("blog", filtered);
  return true;
}

// =============================================================================
// REPOSITORY METHODS: MEDIA
// =============================================================================

export async function getMediaFiles(options?: { search?: string; category?: string }): Promise<MediaFile[]> {
  await seedInitialDataIfNeeded();
  let items = await readStore<MediaFile[]>("media", []);

  if (options?.category && options.category !== "all") {
    items = items.filter((m) => m.category === options.category);
  }

  if (options?.search) {
    const q = options.search.toLowerCase();
    items = items.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.altText && m.altText.toLowerCase().includes(q))
    );
  }

  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function saveMediaFile(file: MediaFile): Promise<MediaFile> {
  await seedInitialDataIfNeeded();
  const files = await readStore<MediaFile[]>("media", []);
  const index = files.findIndex((f) => f.id === file.id);

  file.updatedAt = new Date().toISOString();

  if (index >= 0) {
    files[index] = { ...files[index], ...file };
  } else {
    file.createdAt = new Date().toISOString();
    files.unshift(file);
  }

  await writeStore("media", files);
  return file;
}

export async function deleteMediaFile(id: string): Promise<{ success: boolean; inUseWarning?: string }> {
  await seedInitialDataIfNeeded();
  const files = await readStore<MediaFile[]>("media", []);
  const target = files.find((f) => f.id === id);
  if (!target) return { success: false };

  // Check if media is referenced
  const frames = await getFrames();
  const softlens = await getSoftlens();
  const blog = await getBlogPosts();

  const url = target.url;
  const usedInFrames = frames.some(
    (f) => f.image === url || f.images.includes(url) || (f.specsImage && f.specsImage === url)
  );
  const usedInSoftlens = softlens.some(
    (s) => s.coverImage === url || s.variants.some((v) => v.image === url)
  );
  const usedInBlog = blog.some(
    (b) => b.coverImage === url || b.content.includes(url)
  );

  if (usedInFrames || usedInSoftlens || usedInBlog) {
    const usages: string[] = [];
    if (usedInFrames) usages.push("Katalog Frame");
    if (usedInSoftlens) usages.push("Katalog Softlens");
    if (usedInBlog) usages.push("Artikel Blog");

    return {
      success: false,
      inUseWarning: `Aset ini masih digunakan pada: ${usages.join(", ")}. Hapus referensinya terlebih dahulu sebelum menghapus aset ini.`,
    };
  }

  const filtered = files.filter((f) => f.id !== id);
  await writeStore("media", filtered);
  return { success: true };
}

// =============================================================================
// REPOSITORY METHODS: WEBSITE SETTINGS
// =============================================================================

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  await seedInitialDataIfNeeded();
  const settings = await readStore<WebsiteSettings | null>("settings", null);
  if (settings) {
    const legacyHeadline = /upgrade mata|lihat lebih jernih/i.test(settings.heroHeadline || "");
    const legacySub = /aestht?etic|termurah di tegal/i.test(settings.heroSubheadline || "");
    const legacyTitle = /aestht?etic|termurah di tegal/i.test(settings.globalSeoTitle || "");
    const legacyDesc = /upgrade mata|di lunar eyewear tegal/i.test(settings.globalSeoDescription || "");
    if (legacyHeadline || legacySub || legacyTitle || legacyDesc) {
      return {
        ...settings,
        heroHeadline: legacyHeadline ? "Untuk Setiap\nCerita Matamu" : settings.heroHeadline,
        heroSubheadline: legacySub ? "Optik Modern & Terjangkau · Melayani Seluruh Indonesia & Mancanegara" : settings.heroSubheadline,
        globalSeoTitle: legacyTitle ? "Lunar Eyewear | Optik Modern & Terjangkau" : settings.globalSeoTitle,
        globalSeoDescription: legacyDesc ? "Lihat lebih jernih, tampil lebih berkarakter. Koleksi frame kacamata modern, softlens, periksa mata, dan AR Try-On Lunar Eyewear untuk seluruh Indonesia dan mancanegara." : settings.globalSeoDescription,
      };
    }
    return settings;
  }

  // Fallback to defaults
  return {
    heroHeadline: "Untuk Setiap\nCerita Matamu",
    heroSubheadline: "Optik Modern & Terjangkau · Melayani Seluruh Indonesia & Mancanegara",
    heroCtaText: "Coba AR Try-On",
    heroCtaLink: "/try-on",
    branches: BRANCHES,
    globalSeoTitle: "Lunar Eyewear | Optik Modern & Terjangkau",
    globalSeoDescription:
      "Lihat lebih jernih, tampil lebih berkarakter. Koleksi frame kacamata modern, softlens, periksa mata, dan AR Try-On Lunar Eyewear untuk seluruh Indonesia dan mancanegara.",
    contactPhone: "6285258687315",
    contactWhatsapp: "6285258687315",
    instagramUrl: "https://www.instagram.com/lunareyewear.co/",
    shopeeUrl: "https://wa.me/6285258687315",
    updatedAt: new Date().toISOString(),
  };
}

export async function saveWebsiteSettings(settings: WebsiteSettings): Promise<WebsiteSettings> {
  await seedInitialDataIfNeeded();
  settings.updatedAt = new Date().toISOString();
  await writeStore("settings", settings);
  return settings;
}

// =============================================================================
// REPOSITORY METHODS: ADMIN USERS & AUDIT LOGS
// =============================================================================

export async function getAdminUsers(): Promise<Omit<AdminUser, "passwordHash" | "salt">[]> {
  const users = await readData<AdminUser[]>("users", []);
  return users.map(({ passwordHash, salt, ...safeUser }) => safeUser);
}

function getEnvBootstrapAccounts(): Array<{
  id: string;
  username?: string;
  email: string;
  name: string;
  role: AdminUser["role"];
  password: string;
}> {
  const accounts: Array<{
    id: string;
    username?: string;
    email: string;
    name: string;
    role: AdminUser["role"];
    password: string;
  }> = [];

  const ownerPass = process.env.INITIAL_OWNER_PASSWORD;
  if (ownerPass) {
    const username = (process.env.INITIAL_OWNER_USERNAME?.trim().toLowerCase() || "owner").replace(/^@/, "");
    const email = process.env.INITIAL_OWNER_EMAIL?.trim().toLowerCase() || `${username}@lunareyewear.com`;
    accounts.push({ id: "usr-lunar-owner", username, email, name: "Owner Lunar Eyewear", role: "owner", password: ownerPass });
  }

  const cmsPass = process.env.INITIAL_CMS_PASSWORD;
  if (cmsPass) {
    const username = (process.env.INITIAL_CMS_USERNAME?.trim().toLowerCase() || "cms").replace(/^@/, "");
    const email = process.env.INITIAL_CMS_EMAIL?.trim().toLowerCase() || `${username}@lunareyewear.com`;
    accounts.push({ id: "usr-lunar-cms", username, email, name: "Admin CMS Lunar", role: "admin", password: cmsPass });
  }

  const csPass = process.env.INITIAL_CS_PASSWORD;
  if (csPass) {
    const username = (process.env.INITIAL_CS_USERNAME?.trim().toLowerCase() || "cs").replace(/^@/, "");
    const email = process.env.INITIAL_CS_EMAIL?.trim().toLowerCase() || `${username}@lunareyewear.com`;
    accounts.push({ id: "usr-lunar-cs", username, email, name: "CS Marketplace Lunar", role: "marketplace_cs", password: csPass });
  }

  const legacyEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const legacyPass = process.env.INITIAL_ADMIN_PASSWORD;
  if (legacyEmail && legacyPass && !ownerPass) {
    const existsInList = accounts.some(
      (a) => a.email.toLowerCase() === legacyEmail || (a.username && a.username === legacyEmail)
    );
    if (!existsInList) {
      accounts.push({
        id: randomUUID(),
        email: legacyEmail,
        name: "Owner",
        role: "owner",
        password: legacyPass,
      });
    }
  }

  return accounts;
}

export async function getAdminUserByEmailWithAuth(identifier: string): Promise<AdminUser | null> {
  const cleanId = identifier.toLowerCase().trim().replace(/^@/, "");
  const matches = (u: AdminUser) =>
    u.email.toLowerCase() === cleanId ||
    (Boolean(u.username) && u.username!.toLowerCase() === cleanId);

  const users = await readData<AdminUser[]>("users", []);
  const existing = users.find(matches);
  if (existing) return existing;

  // Bootstrap accounts strictly from explicitly supplied environment variables.
  // Once stored in users.json, existing records are never overwritten.
  const envAccounts = getEnvBootstrapAccounts();
  const matchesEnv = envAccounts.some(
    (a) => a.email.toLowerCase() === cleanId || (Boolean(a.username) && a.username!.toLowerCase() === cleanId)
  );
  if (!matchesEnv) return null;

  return mutateData<AdminUser[], AdminUser | null>("users", async () => [], (rows) => {
    const now = new Date().toISOString();
    for (const candidate of envAccounts) {
      const alreadyExists = rows.some(
        (u) =>
          u.email.toLowerCase() === candidate.email.toLowerCase() ||
          (candidate.username && u.username?.toLowerCase() === candidate.username.toLowerCase())
      );
      if (alreadyExists) continue;
      const { hash, salt } = hashPassword(candidate.password);
      rows.push({
        id: candidate.id,
        ...(candidate.username ? { username: candidate.username } : {}),
        email: candidate.email,
        name: candidate.name,
        role: candidate.role,
        isActive: true,
        passwordHash: hash,
        salt,
        createdAt: now,
        updatedAt: now,
      });
    }
    return rows.find(matches) ?? null;
  });
}

export async function getAdminUserById(id: string): Promise<AdminUser | null> {
  const users = await readData<AdminUser[]>("users", []);
  return users.find((u) => u.id === id) || null;
}

export async function saveAdminUser(user: AdminUser): Promise<void> {
  await mutateData<AdminUser[], void>("users", async () => [], users => {
    const index = users.findIndex(row => row.id === user.id);
    const updated = { ...user, updatedAt: new Date().toISOString() };
    if (index >= 0) users[index] = { ...users[index], ...updated };
    else users.push(updated);
  });
}

export async function recordAdminLogin(id: string) {
  await mutateData<AdminUser[], void>("users", async () => [], users => {
    const row = users.find(u => u.id === id && u.isActive);
    if (!row) throw Error("Akun tidak aktif.");
    row.lastLoginAt = new Date().toISOString();
  });
}

export async function deleteAdminUser(id: string): Promise<{ success: boolean; error?: string }> {
  return mutateData<AdminUser[], { success: boolean; error?: string }>("users", async () => [], users => {
    const index = users.findIndex(row => row.id === id);
    if (index < 0) return { success: false, error: "Pengguna tidak ditemukan." };
    if (users[index].role === "owner" && users[index].isActive &&
        !users.some(row => row.id !== id && row.role === "owner" && row.isActive)) {
      return { success: false, error: "Tidak dapat menghapus satu-satunya akun Owner." };
    }
    users.splice(index, 1);
    return { success: true };
  });
}

export async function addAuditLog(entry: Omit<AuditLog, "id" | "createdAt">): Promise<void> {
  try {
    const newLog: AuditLog = {
      ...entry,
      id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString(),
    };
    await mutateData<AuditLog[], void>("audit", async () => [], logs => {
      logs.unshift(newLog);
      logs.splice(1000);
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

export async function getAuditLogs(options?: { module?: string; limit?: number }): Promise<AuditLog[]> {
  const logs = await readData<AuditLog[]>("audit", []);
  let filtered = logs;
  if (options?.module && options.module !== "all") {
    filtered = filtered.filter((l) => l.module === options.module);
  }
  return filtered.slice(0, options?.limit || 100);
}

// =============================================================================
// REPOSITORY METHODS: SESSIONS
// =============================================================================

export async function createAdminSession(session: AdminSession): Promise<void> {
  await mutateData<AdminSession[], void>("sessions", async () => [], sessions => {
    for (let i = sessions.length - 1; i >= 0; i--) {
      if (!(Date.parse(sessions[i].expiresAt) > Date.now())) sessions.splice(i, 1);
    }
    sessions.push(session);
  });
}

export async function getAdminSession(token: string): Promise<AdminSession | null> {
  if (!token) return null;
  const sessions = await readData<AdminSession[]>("sessions", []);
  return sessions.find(s => s.token === token && Date.parse(s.expiresAt) > Date.now()) ?? null;
}

export async function revokeAdminSession(token: string): Promise<void> {
  await mutateData<AdminSession[], void>("sessions", async () => [], sessions => {
    for (let i = sessions.length - 1; i >= 0; i--) {
      if (sessions[i].token === token) sessions.splice(i, 1);
    }
  });
}

// =============================================================================
// REPOSITORY METHODS: SPONSORSHIPS
// =============================================================================

export async function getSponsorships(): Promise<any[]> {
  try {
    const { readSponsorships } = await import("@/lib/db/sponsorships");
    return await readSponsorships();
  } catch (err) {
    console.error("Failed to read sponsorships:", err);
    return [];
  }
}

// =============================================================================
// REPOSITORY METHODS: PROMOS & CAMPAIGNS
// =============================================================================

export async function getPromos(options?: {
  category?: string;
  status?: string;
  search?: string;
  onlyActive?: boolean;
}): Promise<PromoItem[]> {
  await seedInitialDataIfNeeded();
  const promos = await readStore<PromoItem[]>("promos", []);
  let filtered = [...promos];

  if (options?.category && options.category !== "all") {
    filtered = filtered.filter((p) => p.category === options.category);
  }

  if (options?.status && options.status !== "all") {
    filtered = filtered.filter((p) => p.status === options.status);
  }

  if (options?.search && options.search.trim() !== "") {
    const query = options.search.toLowerCase().trim();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.subtitle?.toLowerCase().includes(query) ||
        p.excerpt.toLowerCase().includes(query) ||
        p.slug.toLowerCase().includes(query)
    );
  }

  if (options?.onlyActive) {
    const now = new Date();
    filtered = filtered.filter((p) => isPromoActive(p, now));
  }

  // Sort by sortOrder ascending, then startAt descending
  return filtered.sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return new Date(b.startAt).getTime() - new Date(a.startAt).getTime();
  });
}

export async function getPromoById(id: string): Promise<PromoItem | null> {
  await seedInitialDataIfNeeded();
  const promos = await readStore<PromoItem[]>("promos", []);
  return promos.find((p) => p.id === id) || null;
}

export async function getPromoBySlug(slug: string): Promise<PromoItem | null> {
  await seedInitialDataIfNeeded();
  const promos = await readStore<PromoItem[]>("promos", []);
  const normalized = (slug || "").trim().toLowerCase();
  if (!normalized) return null;

  return (
    promos.find((p) => p.slug.toLowerCase() === normalized) ||
    promos.find((p) => p.slug.toLowerCase() === `${normalized}-2026`) ||
    promos.find((p) => normalized.startsWith(p.slug.toLowerCase())) ||
    promos.find((p) => p.slug.toLowerCase().startsWith(normalized)) ||
    null
  );
}

/**
 * Public method: Returns ONLY published and currently active promos.
 */
export async function getPublicPromos(options?: {
  category?: PromoCategory;
  limit?: number;
}): Promise<PromoItem[]> {
  await seedInitialDataIfNeeded();
  const promos = await readStore<PromoItem[]>("promos", []);
  const now = new Date();

  let active = promos.filter((p) => isPromoActive(p, now));

  if (options?.category) {
    active = active.filter((p) => p.category === options.category);
  }

  // Sort by sortOrder ascending, then startAt descending
  active.sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return new Date(b.startAt).getTime() - new Date(a.startAt).getTime();
  });

  if (options?.limit && options.limit > 0) {
    return active.slice(0, options.limit);
  }

  return active;
}

/**
 * Public method for Homepage: Returns active promos with showOnHomepage === true.
 */
export async function getHomepagePromos(limit = 3): Promise<PromoItem[]> {
  const active = await getPublicPromos();
  const homepagePromos = active.filter((p) => p.showOnHomepage);
  return homepagePromos.slice(0, limit);
}

export async function getPromoPopupSettings(): Promise<PromoPopupSettings> {
  await seedInitialDataIfNeeded();
  return await readStore<PromoPopupSettings>("promo-settings", DEFAULT_PROMO_POPUP_SETTINGS);
}

export async function savePromoPopupSettings(
  settings: Partial<PromoPopupSettings>,
  adminUser?: { email: string; name?: string; id?: string }
): Promise<PromoPopupSettings> {
  const current = await getPromoPopupSettings();
  const updated: PromoPopupSettings = {
    ...current,
    ...settings,
    updatedAt: new Date().toISOString(),
    updatedBy: adminUser?.name || adminUser?.email || "Admin",
  };

  await writeStore("promo-settings", updated);

  if (adminUser) {
    await addAuditLog({
      userId: adminUser.id,
      userName: adminUser.name,
      userEmail: adminUser.email,
      action: "update",
      module: "promos",
      targetId: "popup-settings",
      details: {
        enabled: updated.enabled,
        featuredPromoId: updated.featuredPromoId,
        frequency: updated.frequency,
      },
    });
  }

  return updated;
}

/**
 * Public method: Returns the featured promo for popup display along with settings.
 */
export async function getFeaturedPopupPromo(): Promise<{
  promo: PromoItem | null;
  settings: PromoPopupSettings;
}> {
  const settings = await getPromoPopupSettings();

  if (!settings.enabled) {
    return { promo: null, settings };
  }

  const now = new Date();
  const promos = await readStore<PromoItem[]>("promos", []);

  // 1. If a specific featuredPromoId is set and still active
  if (settings.featuredPromoId) {
    const specific = promos.find((p) => p.id === settings.featuredPromoId);
    if (specific && isPromoActive(specific, now)) {
      return { promo: specific, settings };
    }
  }

  // 2. Otherwise pick from active promos where showInPopup is true
  const candidates = promos.filter((p) => p.showInPopup && isPromoActive(p, now));
  if (candidates.length === 0) {
    return { promo: null, settings };
  }

  // Sort by popupPriority descending, then sortOrder ascending
  candidates.sort((a, b) => {
    if (b.popupPriority !== a.popupPriority) {
      return b.popupPriority - a.popupPriority;
    }
    return a.sortOrder - b.sortOrder;
  });

  return { promo: candidates[0], settings };
}

export async function savePromo(
  data: Partial<PromoItem> & { title: string },
  adminUser: { email: string; name?: string; id?: string }
): Promise<PromoItem> {
  const promos = await readStore<PromoItem[]>("promos", []);
  const nowIso = new Date().toISOString();

  // Validate title
  const title = String(data.title || "").trim();
  if (!title) {
    throw new Error("Judul promo wajib diisi.");
  }

  // Validate dates
  const startAt = data.startAt ? new Date(data.startAt).toISOString() : nowIso;
  let endAt: string | undefined = undefined;
  if (data.endAt && data.endAt.trim() !== "") {
    const endTimestamp = new Date(data.endAt).getTime();
    const startTimestamp = new Date(startAt).getTime();
    if (isNaN(endTimestamp)) {
      throw new Error("Format tanggal berakhir tidak valid.");
    }
    if (endTimestamp <= startTimestamp) {
      throw new Error("Tanggal berakhir promo harus lebih lanjut daripada tanggal mulai.");
    }
    endAt = new Date(data.endAt).toISOString();
  }

  // Validate hero image if publishing
  const status: PromoStatus = data.status || "draft";
  const heroImageUrl = String(data.heroImageUrl || "").trim();
  if (status === "published" && !heroImageUrl) {
    throw new Error("Promo yang diterbitkan wajib memiliki gambar utama.");
  }

  // Determine slug
  let baseSlug = slugify(data.slug || title);
  if (!baseSlug) {
    baseSlug = `promo-${Date.now()}`;
  }

  const existingIndex = data.id ? promos.findIndex((p) => p.id === data.id) : -1;
  const isNew = existingIndex === -1;
  const promoId = isNew ? `promo-${Date.now()}-${Math.floor(100 + Math.random() * 900)}` : data.id!;

  // Ensure slug uniqueness against all OTHER promos
  let finalSlug = baseSlug;
  let counter = 1;
  while (promos.some((p) => p.slug === finalSlug && p.id !== promoId)) {
    counter++;
    finalSlug = `${baseSlug}-${counter}`;
  }

  const existingPromo = !isNew ? promos[existingIndex] : null;

  const promoItem: PromoItem = {
    id: promoId,
    slug: finalSlug,
    title,
    subtitle: data.subtitle ? String(data.subtitle).trim() : undefined,
    excerpt: String(data.excerpt || "").trim(),
    description: String(data.description || "").trim(),
    category: (data.category as PromoCategory) || "special",
    status,
    startAt,
    endAt,
    heroMediaId: data.heroMediaId,
    heroImageUrl,
    heroImageAlt: data.heroImageAlt ? String(data.heroImageAlt).trim() : title,
    galleryMediaIds: Array.isArray(data.galleryMediaIds) ? data.galleryMediaIds : [],
    galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages : [],
    detailLayout: data.detailLayout === "image-right" ? "image-right" : "image-left",
    collageLayout: data.collageLayout || "grid-2",
    ctaLabel: data.ctaLabel ? String(data.ctaLabel).trim() : undefined,
    ctaUrl: data.ctaUrl ? String(data.ctaUrl).trim() : undefined,
    termsAndConditions: data.termsAndConditions ? String(data.termsAndConditions).trim() : undefined,
    showOnHomepage: Boolean(data.showOnHomepage),
    showInPopup: Boolean(data.showInPopup),
    popupPriority: typeof data.popupPriority === "number" ? data.popupPriority : 0,
    sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : (existingPromo?.sortOrder ?? promos.length + 1),
    seoTitle: data.seoTitle ? String(data.seoTitle).trim() : title,
    seoDescription: data.seoDescription ? String(data.seoDescription).trim() : data.excerpt,
    createdAt: existingPromo?.createdAt || nowIso,
    updatedAt: nowIso,
    createdBy: existingPromo?.createdBy || adminUser.name || adminUser.email,
    updatedBy: adminUser.name || adminUser.email,
  };

  if (isNew) {
    promos.unshift(promoItem);
  } else {
    promos[existingIndex] = promoItem;
  }

  await writeStore("promos", promos);

  await addAuditLog({
    userId: adminUser.id,
    userName: adminUser.name,
    userEmail: adminUser.email,
    action: isNew ? "create" : "update",
    module: "promos",
    targetId: promoItem.id,
    details: {
      title: promoItem.title,
      slug: promoItem.slug,
      category: promoItem.category,
      status: promoItem.status,
    },
  });

  return promoItem;
}

export async function deletePromo(
  id: string,
  adminUser: { email: string; name?: string; id?: string }
): Promise<boolean> {
  const promos = await readStore<PromoItem[]>("promos", []);
  const target = promos.find((p) => p.id === id);
  if (!target) return false;

  const filtered = promos.filter((p) => p.id !== id);
  await writeStore("promos", filtered);

  // If this promo was the featured promo in popup settings, reset it
  const settings = await getPromoPopupSettings();
  if (settings.featuredPromoId === id) {
    await savePromoPopupSettings({ ...settings, featuredPromoId: undefined });
  }

  await addAuditLog({
    userId: adminUser.id,
    userName: adminUser.name,
    userEmail: adminUser.email,
    action: "delete",
    module: "promos",
    targetId: target.id,
    details: {
      title: target.title,
      slug: target.slug,
    },
  });

  return true;
}

export async function updatePromoStatus(
  id: string,
  status: PromoStatus,
  adminUser: { email: string; name?: string; id?: string }
): Promise<PromoItem | null> {
  const promos = await readStore<PromoItem[]>("promos", []);
  const targetIndex = promos.findIndex((p) => p.id === id);
  if (targetIndex === -1) return null;

  const target = promos[targetIndex];
  if (status === "published" && !target.heroImageUrl) {
    throw new Error("Promo tidak dapat diterbitkan tanpa gambar utama.");
  }

  target.status = status;
  target.updatedAt = new Date().toISOString();
  target.updatedBy = adminUser.name || adminUser.email;
  promos[targetIndex] = target;

  await writeStore("promos", promos);

  await addAuditLog({
    userId: adminUser.id,
    userName: adminUser.name,
    userEmail: adminUser.email,
    action: status === "published" ? "publish" : status === "archived" ? "archive" : "update",
    module: "promos",
    targetId: target.id,
    details: {
      title: target.title,
      status,
    },
  });

  return target;
}


