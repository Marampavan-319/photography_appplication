import type {
  AmbassadorApplication,
  AmbassadorProfile,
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

// ONLY the 10 actual products from the Google Stitch Product Catalogue.
export const PRODUCTS: Product[] = [
  {
    id: "mp-wa-01",
    name: "Royal Ivory Silk Wedding Album",
    category: "Wedding Albums",
    price: 4899,
    img: "/images/cat_wedding_albums.jpg",
    gallery: [
      "/images/cat_wedding_albums.jpg",
      "/images/cat_photo_albums.jpg",
      "/images/cat_photo_prints.jpg",
    ],
    description:
      "40 archival layflat spreads bound in raw mulberry silk with a hand-embossed champagne gold spine.",
    availability: "In Stock",
    rating: 5.0,
    reviewCount: 42,
    bestseller: true,
    featured: true,
    dimensionsLabel: "Album Dimensions",
    materialLabel: "Cover Material",
    optionGroups: [
      {
        label: "Album Dimensions",
        choices: [
          "10 × 10 in (40 Spreads)",
          "12 × 12 in (50 Spreads)",
          "14 × 11 in Landscape",
        ],
      },
      {
        label: "Cover Material",
        choices: [
          "Ivory Mulberry Silk",
          "Deep Burgundy Velvet",
          "Blush Linen",
        ],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Custom Foil Monogram (Optional)",
    monogramPlaceholder: "e.g., Meera & Karthik · 14 Dec 2026",
  },
  {
    id: "mp-pf-01",
    name: "Heritage Brass & Walnut Frame",
    category: "Photo Frames",
    price: 1499,
    img: "/images/cat_photo_frames.jpg",
    gallery: [
      "/images/cat_photo_frames.jpg",
      "/images/cat_photo_prints.jpg",
      "/images/cat_wedding_albums.jpg",
    ],
    description:
      "Solid Indian walnut frame inlaid with brushed champagne brass trim and anti-glare museum glass.",
    availability: "In Stock",
    rating: 4.9,
    reviewCount: 31,
    featured: true,
    dimensionsLabel: "Frame Size",
    materialLabel: "Matting Style",
    optionGroups: [
      {
        label: "Frame Size",
        choices: ["8 × 10 in", "11 × 14 in", "16 × 20 in"],
      },
      {
        label: "Matting Style",
        choices: [
          "Archival Ivory Mat",
          "Full-Bleed Borderless",
          "Deep Burgundy Velvet Mat",
        ],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Backplate Brass Engraving (Optional)",
    monogramPlaceholder: "e.g., Family Portrait · Bengaluru",
  },
  {
    id: "mp-pp-01",
    name: "Archival Cotton Matte Print Set",
    category: "Photo Prints",
    price: 799,
    img: "/images/cat_photo_prints.jpg",
    gallery: [
      "/images/cat_photo_prints.jpg",
      "/images/cat_photo_frames.jpg",
      "/images/cat_photo_albums.jpg",
    ],
    description:
      "Set of 24 museum-grade 310gsm cotton rag archival prints tied in a blush silk ribbon.",
    availability: "In Stock",
    rating: 4.9,
    reviewCount: 54,
    featured: true,
    dimensionsLabel: "Print Size",
    materialLabel: "Border Finish",
    optionGroups: [
      {
        label: "Print Size",
        choices: ["4 × 6 in (24 Prints)", "5 × 7 in (24 Prints)", "6 × 8 in (24 Prints)"],
      },
      {
        label: "Border Finish",
        choices: [
          "Soft Deckled Edge",
          "Classic 5mm Ivory Border",
          "Borderless Full Bleed",
        ],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Keepsake Ribbon Tag Note (Optional)",
    monogramPlaceholder: "e.g., Summer in Coorg",
  },
  {
    id: "mp-pa-01",
    name: "Heirloom Linen Layflat Album",
    category: "Photo Albums",
    price: 2899,
    img: "/images/cat_photo_albums.jpg",
    gallery: [
      "/images/cat_photo_albums.jpg",
      "/images/cat_wedding_albums.jpg",
      "/images/cat_photo_prints.jpg",
    ],
    description:
      "Seamless 180-degree layflat binding with thick archival pages for family milestones.",
    availability: "In Stock",
    rating: 4.9,
    reviewCount: 28,
    dimensionsLabel: "Album Format",
    materialLabel: "Linen Shade",
    optionGroups: [
      {
        label: "Album Format",
        choices: ["10 × 10 in (30 Spreads)", "12 × 12 in (40 Spreads)"],
      },
      {
        label: "Linen Shade",
        choices: ["Natural Oat Linen", "Blush Rose Linen", "Deep Plum Linen"],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Cover Debossing Text (Optional)",
    monogramPlaceholder: "e.g., Our Beloved · 2026",
  },
  {
    id: "mp-pc-01",
    name: "Brass Easel Desk Photo Calendar",
    category: "Photo Calendars",
    price: 1199,
    img: "/images/cat_photo_calendars.jpg",
    gallery: [
      "/images/cat_photo_calendars.jpg",
      "/images/cat_photo_prints.jpg",
      "/images/cat_photo_frames.jpg",
    ],
    description:
      "Twelve monthly 300gsm textured cotton cards paired with a weighted brushed brass desk easel.",
    availability: "In Stock",
    rating: 4.8,
    reviewCount: 19,
    dimensionsLabel: "Card Format",
    materialLabel: "Start Month",
    optionGroups: [
      {
        label: "Card Format",
        choices: ["5 × 7 in Portrait", "6 × 8 in Portrait"],
      },
      {
        label: "Start Month",
        choices: ["January 2027", "April 2027", "Custom 12-Month Run"],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Header Title (Optional)",
    monogramPlaceholder: "e.g., Moments of Stillness",
  },
  {
    id: "mp-pf-02",
    name: "Gallery Trio Brass Frame Set",
    category: "Photo Frames",
    price: 3499,
    img: "/images/cat_photo_frames.jpg",
    gallery: [
      "/images/cat_photo_frames.jpg",
      "/images/cat_photo_prints.jpg",
      "/images/cat_photo_albums.jpg",
    ],
    description:
      "Curated set of three matching slimline champagne brass wall frames with archival ivory mats.",
    availability: "Limited Stock",
    rating: 4.9,
    reviewCount: 17,
    dimensionsLabel: "Set Dimensions",
    materialLabel: "Frame Finish",
    optionGroups: [
      {
        label: "Set Dimensions",
        choices: ["Three 8 × 10 in Frames", "Three 11 × 14 in Frames"],
      },
      {
        label: "Frame Finish",
        choices: ["Brushed Champagne Brass", "Walnut & Brass Trim"],
      },
    ],
    allowMonogram: false,
  },
  {
    id: "mp-wa-02",
    name: "Velvet Burgundy Bridal Keepsake",
    category: "Wedding Albums",
    price: 5499,
    img: "/images/cat_wedding_albums.jpg",
    gallery: [
      "/images/cat_wedding_albums.jpg",
      "/images/cat_photo_albums.jpg",
      "/images/cat_photo_prints.jpg",
    ],
    description:
      "Plush deep burgundy Italian velvet cover with custom gold-foil couple monogram and 50 spreads.",
    availability: "Made to Order",
    rating: 5.0,
    reviewCount: 24,
    dimensionsLabel: "Album Dimensions",
    materialLabel: "Presentation Box",
    optionGroups: [
      {
        label: "Album Dimensions",
        choices: ["12 × 12 in (50 Spreads)", "14 × 11 in Landscape (50 Spreads)"],
      },
      {
        label: "Presentation Box",
        choices: [
          "Burgundy Velvet Clamshell Box",
          "Raw Mulberry Silk Slipcase",
        ],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Couple Gold-Foil Monogram",
    monogramPlaceholder: "e.g., A & R · December 2026",
  },
  {
    id: "mp-pa-02",
    name: "Blush Linen Studio Memory Book",
    category: "Photo Albums",
    price: 2199,
    img: "/images/cat_photo_albums.jpg",
    gallery: [
      "/images/cat_photo_albums.jpg",
      "/images/cat_wedding_albums.jpg",
      "/images/cat_photo_prints.jpg",
    ],
    description:
      "Compact hardbound linen album with glassine interleaving sheets and acid-free cream pages.",
    availability: "In Stock",
    rating: 4.8,
    reviewCount: 22,
    dimensionsLabel: "Album Size",
    materialLabel: "Page Style",
    optionGroups: [
      {
        label: "Album Size",
        choices: ["8 × 8 in (25 Spreads)", "10 × 10 in (30 Spreads)"],
      },
      {
        label: "Page Style",
        choices: [
          "Cream Cotton with Glassine",
          "Warm Ivory Heavyweight Matte",
        ],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Spine Title (Optional)",
    monogramPlaceholder: "e.g., First Year Memories",
  },
  {
    id: "mp-pp-02",
    name: "Panoramic Archival Fine Art Print",
    category: "Photo Prints",
    price: 1299,
    img: "/images/cat_photo_prints.jpg",
    gallery: [
      "/images/cat_photo_prints.jpg",
      "/images/cat_photo_frames.jpg",
      "/images/cat_photo_calendars.jpg",
    ],
    description:
      "Museum-quality 12-colour pigment ink panoramic print on Hahnemuhle Photo Rag.",
    availability: "In Stock",
    rating: 4.9,
    reviewCount: 15,
    dimensionsLabel: "Panoramic Size",
    materialLabel: "Paper Stock",
    optionGroups: [
      {
        label: "Panoramic Size",
        choices: ["12 × 24 in", "16 × 32 in", "20 × 40 in"],
      },
      {
        label: "Paper Stock",
        choices: [
          "Hahnemuhle Photo Rag 308gsm",
          "Museum Cotton Etching 310gsm",
        ],
      },
    ],
    allowMonogram: false,
  },
  {
    id: "mp-pc-02",
    name: "Wall-Mounted Linen Photo Calendar",
    category: "Photo Calendars",
    price: 1399,
    img: "/images/cat_photo_calendars.jpg",
    gallery: [
      "/images/cat_photo_calendars.jpg",
      "/images/cat_photo_prints.jpg",
      "/images/cat_photo_albums.jpg",
    ],
    description:
      "Large-format monthly tear-off wall calendar bound with a brass hanging bar and cotton paper.",
    availability: "In Stock",
    rating: 4.8,
    reviewCount: 13,
    dimensionsLabel: "Wall Size",
    materialLabel: "Binding Bar",
    optionGroups: [
      {
        label: "Wall Size",
        choices: ["11 × 17 in", "13 × 19 in"],
      },
      {
        label: "Binding Bar",
        choices: ["Brushed Champagne Brass", "Hand-Rubbed Walnut"],
      },
    ],
    allowMonogram: true,
    monogramLabel: "Year / Family Name (Optional)",
    monogramPlaceholder: "e.g., The Nair Family · 2027",
  },
];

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
  status: "Active",
  registeredAt: "02 Nov 2026",
};

export const DEMO_CUSTOMER_PROFILE: CustomerProfile = {
  id: "cust-meera-01",
  name: "Meera Nair",
  email: "meera.nair@mindfulphoto.in",
  phone: "+91 98450 22991",
  city: "Bengaluru, Karnataka",
  status: "Active",
  registeredAt: "12 Nov 2026",
};

export const DEFAULT_CUSTOMERS: CustomerProfile[] = [
  DEMO_CUSTOMER_PROFILE,
  DEFAULT_CUSTOMER_PROFILE,
  {
    id: "cust-rohan-01",
    name: "Rohan Deshmukh",
    email: "rohan.d@example.in",
    phone: "+91 97650 11234",
    city: "Pune, Maharashtra",
    status: "Active",
    registeredAt: "25 Nov 2026",
  },
  {
    id: "cust-priya-01",
    name: "Priya Kulkarni",
    email: "priya.k@example.in",
    phone: "+91 98201 77610",
    city: "Mumbai, Maharashtra",
    status: "Active",
    registeredAt: "01 Dec 2026",
  },
  {
    id: "cust-aarav-01",
    name: "Aarav Mehta",
    email: "aarav.mehta@example.in",
    phone: "+91 98111 45090",
    city: "Hyderabad, Telangana",
    status: "Inactive",
    registeredAt: "18 Oct 2026",
  },
];

export const DEFAULT_AMBASSADOR_PROFILE: AmbassadorProfile = {
  id: "amb-ananya-01",
  name: "Ananya Rao",
  email: "ananya.rao@mindfulphoto.in",
  phone: "+91 98801 44520",
  city: "Bengaluru, Karnataka",
  social: "@ananyarao.frames",
  bio: "Wedding & lifestyle storyteller partnering with families across South India.",
  referralCode: "ANANYA-MP10",
  tier: "Gold Studio Partner (10% Commission)",
  status: "Active",
  registeredAt: "15 Oct 2026",
  referredCustomersCount: 14,
  referredOrdersCount: 19,
  totalCommissionEarned: 4850,
};

export const DEFAULT_AMBASSADORS: AmbassadorProfile[] = [
  DEFAULT_AMBASSADOR_PROFILE,
  {
    id: "amb-vikram-01",
    name: "Vikramaditya Sen",
    email: "vikram.sen@mindfulphoto.in",
    phone: "+91 98301 66712",
    city: "Kolkata, West Bengal",
    social: "@vikramsen.weddings",
    bio: "Fine-art destination wedding photographer and archival print curator.",
    referralCode: "VIKRAM-MP10",
    tier: "Gold Studio Partner (10% Commission)",
    status: "Active",
    registeredAt: "29 Oct 2026",
    referredCustomersCount: 9,
    referredOrdersCount: 12,
    totalCommissionEarned: 3420,
  },
  {
    id: "amb-kavya-01",
    name: "Kavya Menon",
    email: "kavya.menon@mindfulphoto.in",
    phone: "+91 98950 22314",
    city: "Kochi, Kerala",
    social: "@kavyamenon.stories",
    bio: "Editorial portrait artist and bespoke wedding album consultant.",
    referralCode: "KAVYA-MP10",
    tier: "Silver Studio Partner (10% Commission)",
    status: "Inactive",
    registeredAt: "04 Nov 2026",
    referredCustomersCount: 4,
    referredOrdersCount: 5,
    totalCommissionEarned: 1180,
  },
];

export const DEFAULT_AMBASSADOR_APPLICATIONS: AmbassadorApplication[] = [
  {
    id: "app-1001",
    customerId: "cust-rohan-01",
    fullName: "Rohan Deshmukh",
    email: "rohan.d@example.in",
    phone: "+91 97650 11234",
    socialLinks: "https://instagram.com/rohan.frames · @rohandeshmukh",
    reason:
      "I lead a college photography collective in Pune and frequently recommend Mindful Photography layflat albums to graduating students and families.",
    experience: "3 years organizing campus photo exhibitions and portrait drives.",
    status: "Pending",
    submittedAt: "08 Dec 2026",
  },
  {
    id: "app-1002",
    customerId: "cust-priya-01",
    fullName: "Priya Kulkarni",
    email: "priya.k@example.in",
    phone: "+91 98201 77610",
    socialLinks: "https://instagram.com/priyakulkarni.studio",
    reason:
      "I style family portrait walls in Mumbai and want to share solid walnut frames and cotton rag print sets with my interior clients.",
    experience: "Interior stylist collaborating with boutique portrait studios.",
    status: "Pending",
    submittedAt: "07 Dec 2026",
  },
  {
    id: "app-0998",
    customerId: "cust-ananya-rao",
    fullName: "Ananya Rao",
    email: "ananya.rao@mindfulphoto.in",
    phone: "+91 98801 44520",
    socialLinks: "@ananyarao.frames (Instagram · 24.5K)",
    reason:
      "Wedding & lifestyle storyteller partnering with families across South India.",
    experience: "5 years as lead wedding photographer in Bengaluru.",
    status: "Approved",
    submittedAt: "12 Oct 2026",
    reviewedAt: "15 Oct 2026",
    reviewNotes: "Strong portfolio alignment and verified Bengaluru studio referrals.",
  },
];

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
    customerId: "cust-meera-01",
    customerEmail: "meera.nair@mindfulphoto.in",
    customerName: "Meera Nair",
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
    customerId: "cust-ananya-01",
    customerEmail: "ananya.sharma@example.in",
    customerName: "Ananya Sharma",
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
