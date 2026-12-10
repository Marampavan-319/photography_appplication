import type { Product } from "@/types/store";

/**
 * Session 1 product master transcribed from the Mindful Memories
 * Pricing & Exclusive Combo Collections catalogue (individual products only).
 * Unknown prices are explicitly marked as price-on-request; no price is inferred.
 *
 * Product photography and inventory quantities remain demo placeholders until
 * approved business assets and real stock figures are supplied.
 */
const albumRows = [
  { type: "A4", prices: [2199, 2399, 2999, 3799] },
  { type: "A3 Premium", prices: [2799, 2999, 3699, 4399] },
  { type: "Signature", prices: [3299, 3499, 4099, 4799] },
] as const;
const photoCounts = [80, 100, 150, 200] as const;

const albums: Product[] = albumRows.flatMap((row) =>
  photoCounts.map((count, index) => ({
    id: `mm-album-${row.type.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${count}`,
    name: `${row.type} Album – ${count} Photos`,
    category: "Photo Albums" as const,
    price: row.prices[index],
    img: "/images/cat_photo_albums.jpg",
    gallery: ["/images/cat_photo_albums.jpg", "/images/cat_wedding_albums.jpg"],
    description: `${row.type} album configuration for ${count} photographs, as listed in the official pricing catalogue.`,
    availability: "Made to Order" as const,
    rating: 0,
    reviewCount: 0,
    dimensionsLabel: "Album Type",
    materialLabel: "Photo Count",
    optionGroups: [],
  }))
);

function item(
  id: string,
  name: string,
  category: Product["category"],
  price: number,
  image: string,
  description: string,
  priceOnRequest = false
): Product {
  return {
    id,
    name,
    category,
    price,
    img: image,
    gallery: [image],
    description,
    availability: "Made to Order",
    rating: 0,
    reviewCount: 0,
    dimensionsLabel: "Product Details",
    materialLabel: "Options",
    optionGroups: [],
    ...(priceOnRequest ? { priceOnRequest: true } : {}),
  };
}

export const PRODUCTS: Product[] = [
  ...albums,
  item("mm-frame-12x8", "12 × 8 Photo Frame", "Photo Frames", 399, "/images/cat_photo_frames.jpg", "12 × 8 photo frame."),
  item("mm-frame-12x18", "12 × 18 Photo Frame", "Photo Frames", 599, "/images/cat_photo_frames.jpg", "12 × 18 photo frame."),
  item("mm-calendar-3-page", "3-Page Wall Calendar", "Photo Calendars", 349, "/images/cat_photo_calendars.jpg", "3-page wall calendar."),
  item("mm-calendar-6-page", "6-Page Wall Calendar", "Photo Calendars", 649, "/images/cat_photo_calendars.jpg", "6-page wall calendar."),
  item("mm-polaroid-10", "10 Polaroid Photos", "Photo Prints", 99, "/images/cat_photo_prints.jpg", "Pack of 10 Polaroid photos."),
  item("mm-journey-book", "Journey Book", "Journey Books", 0, "/images/cat_photo_albums.jpg", "Journey Book. The catalogue lists this item as Price on Request.", true),
  item("mm-addon-mixing-sheets", "Album Mixing Sheets", "Album Add-ons", 0, "/images/cat_photo_albums.jpg", "Album add-on. Individual price is not specified in the catalogue.", true),
  item("mm-addon-suitcase-album", "Suitcase-Type Album", "Album Add-ons", 0, "/images/cat_photo_albums.jpg", "Album add-on. Individual price is not specified in the catalogue.", true),
];

export const CATEGORIES: {
  name: Product["category"];
  subtitle: string;
  img: string;
}[] = [
  { name: "Photo Albums", subtitle: "A4, A3 Premium and Signature albums", img: "/images/cat_photo_albums.jpg" },
  { name: "Photo Frames", subtitle: "12 × 8 and 12 × 18 frames", img: "/images/cat_photo_frames.jpg" },
  { name: "Photo Calendars", subtitle: "3-page and 6-page calendars", img: "/images/cat_photo_calendars.jpg" },
  { name: "Photo Prints", subtitle: "10-photo Polaroid pack", img: "/images/cat_photo_prints.jpg" },
  { name: "Journey Books", subtitle: "Price on request", img: "/images/cat_photo_albums.jpg" },
  { name: "Album Add-ons", subtitle: "Mixing sheets and suitcase-type album", img: "/images/cat_photo_albums.jpg" },
];
