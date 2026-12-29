import { techGuruGallery } from "@/assets/tech-guru";
import type { SiteImage } from "@/data/siteContentStore";

export interface GalleryItem {
  src: string;
  caption: string;
  year: number;
  eventTitle: string;
}

export interface GalleryYearCollection {
  year: number;
  title: string;
  subtitle: string;
  dateLabel: string;
  location: string;
  eventUrl?: string;
  images: GalleryItem[];
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export const techGuru2026Gallery: GalleryItem[] = Array.from({ length: 46 }, (_, i) => ({
  src: `/gallery/2026/tgm-2026-${pad2(i + 1)}.webp`,
  caption: `Tech Guru Meetup 2026 — photograph ${i + 1}`,
  year: 2026,
  eventTitle: "Tech Guru Meetup 2026",
}));

export const techGuru2025Gallery: GalleryItem[] = techGuruGallery.map((src, i) => ({
  src,
  caption: `Tech Guru Meetup 2025 — photograph ${i + 1}`,
  year: 2025,
  eventTitle: "Tech Guru Meetup 2025",
}));

export const techGuru2024Gallery: GalleryItem[] = Array.from({ length: 4 }, (_, i) => ({
  src: `/gallery/2024/tgm-2024-${pad2(i + 1)}.webp`,
  caption: `Tech Guru Meetup 2024 — photograph ${i + 1}`,
  year: 2024,
  eventTitle: "Tech Guru Meetup 2024",
}));

export const GALLERY_COLLECTIONS: GalleryYearCollection[] = [
  {
    year: 2026,
    title: "Tech Guru Meetup 2026",
    subtitle:
      "Business connections, innovation showcases, awards and homecoming moments from the 2026 edition.",
    dateLabel: "December 18, 2026",
    location: "La Palm Royal Beach Hotel, Accra",
    eventUrl: "https://events.techhubafrica.org/past-events/tech-guru-meetup-2026",
    images: techGuru2026Gallery,
  },
  {
    year: 2025,
    title: "Tech Guru Meetup 2025",
    subtitle:
      "Business connections, innovation showcases and the people behind Tech Hub Africa.",
    dateLabel: "December 19, 2025",
    location: "Accra, Ghana",
    eventUrl: "https://events.techhubafrica.org/past-events/tech-guru-meetup-2025",
    images: techGuru2025Gallery,
  },
  {
    year: 2024,
    title: "Tech Guru Meetup 2024",
    subtitle:
      "Highlights from the 2024 gathering of founders, builders and technology leaders.",
    dateLabel: "December 20, 2024",
    location: "Accra, Ghana",
    eventUrl: "https://events.techhubafrica.org/past-events/tech-guru-meetup-2024",
    images: techGuru2024Gallery,
  },
];

function extractYear(dateStr: string, fallback: number): number {
  const match = dateStr.match(/\b(20\d{2})\b/);
  return match ? Number(match[1]) : fallback;
}

export function buildGalleryCollections(cmsImages: SiteImage[]): GalleryYearCollection[] {
  const map = new Map<number, GalleryYearCollection>();

  for (const col of GALLERY_COLLECTIONS) {
    map.set(col.year, { ...col, images: [...col.images] });
  }

  const newestBuiltInYear = GALLERY_COLLECTIONS[0]?.year ?? new Date().getFullYear();

  // Prepend CMS-uploaded images into their detected year so new uploads appear first
  for (let i = cmsImages.length - 1; i >= 0; i--) {
    const img = cmsImages[i];
    const year = extractYear(img.date || "", newestBuiltInYear);
    const existing = map.get(year);
    const item: GalleryItem = {
      src: img.src,
      caption: img.caption || `Tech Hub Africa ${year}`,
      year,
      eventTitle: existing?.title ?? `Tech Hub Africa ${year}`,
    };

    if (existing) {
      existing.images.unshift(item);
    } else {
      map.set(year, {
        year,
        title: `Tech Guru Meetup ${year}`,
        subtitle: `Uploaded photographs from ${year}.`,
        dateLabel: img.date || String(year),
        location: "Accra, Ghana",
        images: [item],
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.year - a.year);
}
