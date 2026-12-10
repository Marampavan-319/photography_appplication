import type {
  CartItem,
  CategoryName,
  CustomerOrder,
  CustomerProfile,
  OrderStage,
  Product,
  ProductReview,
  SavedAddress,
} from "@/types/store";

export const CATEGORIES: {
  name: CategoryName;
  subtitle: string;
  img: string;
}[] = [
  {
    name: "Photo Frames",
    subtitle: "Walnut & brushed brass",
    img: "/images/cat_photo_frames.jpg",
  },
  {
    name: "Photo Albums",
    subtitle: "Layflat linen keepsakes",
    img: "/images/cat_photo_albums.jpg",
  },
  {
    name: "Photo Prints",
    subtitle: "310gsm cotton rag prints",
    img: "/images/cat_photo_prints.jpg",
  },
  {
    name: "Wedding Albums",
    subtitle: "Mulberry silk & velvet",
    img: "/images/cat_wedding_albums.jpg",
  },
  {
    name: "Photo Calendars",
    subtitle: "Brass easel & wall sets",
    img: "/images/cat_photo_calendars.jpg",
  },
];

export { PRODUCTS, CATEGORIES } from "@/data/catalogue-session1";
import { PRODUCTS } from "@/data/catalogue-session1";

export const ORDER_STAGES: OrderStage[] = [
  "Order Placed",
  "Order Confirmed",
  "Manufacturer Processing",
  "Production",
  "Quality Check",
  "Packaging",
  "Dispatch",
  "Delivery",
];

export const DEFAULT_CUSTOMER_PROFILE: CustomerProfile = {
  id: "cust-ananya-01",
  name: "Ananya Sharma",
  email: "ananya.sharma@example.in",
  phone: "+91 98450 11234",
  city: "Bengaluru, Karnataka",
};

export const DEMO_CUSTOMER_PROFILE: CustomerProfile = {
  id: "cust-meera-01",
  name: "Meera Nair",
  email: "meera.nair@mindfulphoto.in",
  phone: "+91 98450 22991",
  city: "Bengaluru, Karnataka",
};

export const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: "addr-1",
    label: "Home · Indiranagar",
    recipientName: "Ananya Sharma",
    street: "14, 12th Main Road, HAL 2nd Stage, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560008",
    phone: "+91 98450 11234",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Studio · Koramangala",
    recipientName: "Ananya Sharma",
    street: "88, 4th Block, Koramangala",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560034",
    phone: "+91 98450 11234",
    isDefault: false,
  },
];

export const DEFAULT_WISHLIST_IDS: string[] = ["mp-wa-01", "mp-pf-01"];

export const DEFAULT_CART_ITEMS: CartItem[] = [
  {
    cartItemId: "seed-1",
    productId: "mp-wa-01",
    name: "Royal Ivory Silk Wedding Album",
    category: "Wedding Albums" as CategoryName,
    price: 4899,
    qty: 1,
    img: "/images/cat_wedding_albums.jpg",
    meta: '12 × 12 in · Ivory Mulberry Silk · Gold Foil Monogram ("M & K")',
    options: {
      "Album Dimensions": "12 × 12 in (50 Spreads)",
      "Cover Material": "Ivory Mulberry Silk",
    },
    monogram: "M & K",
    uploadedPhoto: {
      dataUrl: "/images/cat_wedding_albums.jpg",
      fileName: "meera_karthik_wedding_sample.jpg",
      fileSize: 695556,
      mimeType: "image/jpeg",
    },
  },
  {
    cartItemId: "seed-2",
    productId: "mp-pp-01",
    name: "Archival Cotton Matte Print Set",
    category: "Photo Prints" as CategoryName,
    price: 799,
    qty: 2,
    img: "/images/cat_photo_prints.jpg",
    meta: "5 × 7 in (24 Prints) · Soft Deckled Edge · 310gsm Cotton Rag",
    options: {
      "Print Size": "5 × 7 in (24 Prints)",
      "Border Finish": "Soft Deckled Edge",
    },
    uploadedPhoto: {
      dataUrl: "/images/cat_photo_prints.jpg",
      fileName: "bengaluru_portrait_series.jpg",
      fileSize: 712942,
      mimeType: "image/jpeg",
    },
  },
];

export const DEFAULT_ORDERS: CustomerOrder[] = [
  {
    id: "ord-8410",
    orderNumber: "MP-2026-8410",
    date: "05 Dec 2026",
    status: "Quality Check",
    stageIndex: 4, // 0..7 => Quality Check
    items: [
      {
        productId: "mp-wa-01",
        name: "Royal Ivory Silk Wedding Album",
        category: "Wedding Albums",
        img: "/images/cat_wedding_albums.jpg",
        qty: 1,
        price: 4899,
        meta: "12 × 12 in · Raw Mulberry Silk · Gold Foil Monogram",
        uploadedPhoto: {
          dataUrl: "/images/cat_wedding_albums.jpg",
          fileName: "wedding_album_cover_photo.jpg",
          fileSize: 695556,
          mimeType: "image/jpeg",
        },
      },
    ],
    subtotal: 4899,
    gst: 588,
    total: 5487,
    paymentMethod: "UPI / QR (GPay)",
    deliveryAddress:
      "Home · Indiranagar — 14, 12th Main Road, HAL 2nd Stage, Bengaluru 560008, Karnataka",
    estimatedDispatch: "10 Dec 2026",
  },
  {
    id: "ord-7902",
    orderNumber: "MP-2026-7902",
    date: "14 Nov 2026",
    status: "Delivery",
    stageIndex: 7, // Delivered
    items: [
      {
        productId: "mp-pf-01",
        name: "Heritage Brass & Walnut Frame",
        category: "Photo Frames",
        img: "/images/cat_photo_frames.jpg",
        qty: 1,
        price: 1499,
        meta: "11 × 14 in · Archival Ivory Mat",
        uploadedPhoto: {
          dataUrl: "/images/cat_photo_frames.jpg",
          fileName: "family_landscape_frame.jpg",
          fileSize: 705372,
          mimeType: "image/jpeg",
        },
      },
    ],
    subtotal: 1499,
    gst: 180,
    total: 1679,
    paymentMethod: "Credit Card (Visa)",
    deliveryAddress:
      "Studio · Koramangala — 88, 4th Block, Koramangala, Bengaluru 560034, Karnataka",
    estimatedDispatch: "Delivered on 18 Nov 2026",
  },
];

export const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: "rev-1",
    productId: "mp-wa-01",
    productName: "Royal Ivory Silk Wedding Album",
    author: "Meera & Karthik Nair",
    city: "Bengaluru",
    rating: 5,
    comment:
      "Our wedding album arrived wrapped in linen with the most delicate gold embossing. Every layflat spread feels like a gallery piece.",
    date: "02 Dec 2026",
    verified: true,
  },
  {
    id: "rev-2",
    productId: "mp-pf-01",
    productName: "Heritage Brass & Walnut Frame",
    author: "Priya Kulkarni",
    city: "Mumbai",
    rating: 5,
    comment:
      "The solid walnut grain and anti-glare museum glass make our family portraits glow without harsh reflections.",
    date: "27 Nov 2026",
    verified: true,
  },
  {
    id: "rev-3",
    productId: "mp-pa-01",
    productName: "Heirloom Linen Layflat Album",
    author: "Rohan Deshmukh",
    city: "Pune",
    rating: 5,
    comment:
      "Colour fidelity on the archival pages is spot-on, and the seamless 180-degree binding opens completely flat.",
    date: "21 Nov 2026",
    verified: true,
  },
  {
    id: "rev-4",
    productId: "mp-pp-01",
    productName: "Archival Cotton Matte Print Set",
    author: "Kavya Menon",
    city: "Kochi",
    rating: 5,
    comment:
      "The 310gsm cotton rag paper texture and blush silk ribbon presentation turned our travel photos into tangible keepsakes.",
    date: "16 Nov 2026",
    verified: true,
  },
];

export function formatINR(amount: number): string {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
