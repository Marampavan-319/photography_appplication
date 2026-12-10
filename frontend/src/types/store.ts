export type CategoryName =
  | "Photo Frames"
  | "Photo Albums"
  | "Photo Prints"
  | "Wedding Albums"
  | "Photo Calendars";

export interface ProductOptionGroup {
  label: string;
  choices: string[];
}

export interface Product {
  id: string;
  name: string;
  category: CategoryName;
  price: number;
  img: string;
  gallery: string[];
  description: string;
  availability: "In Stock" | "Made to Order" | "Limited Stock";
  rating: number;
  reviewCount: number;
  bestseller?: boolean;
  featured?: boolean;
  dimensionsLabel: string;
  materialLabel: string;
  optionGroups: ProductOptionGroup[];
  allowMonogram?: boolean;
  monogramLabel?: string;
  monogramPlaceholder?: string;
}

export interface UploadedCustomerPhoto {
  dataUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  category: CategoryName;
  price: number;
  qty: number;
  img: string;
  meta: string;
  options: Record<string, string>;
  monogram?: string;
  uploadedPhoto?: UploadedCustomerPhoto;
}

export type AccountStatus = "Active" | "Inactive";

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  avatarUrl?: string;
  status?: AccountStatus;
  registeredAt?: string;
  referredBy?: string;
}

export interface AmbassadorProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  social: string;
  bio: string;
  referralCode: string;
  tier: string;
  avatarUrl?: string;
  status: AccountStatus;
  registeredAt: string;
  referredCustomersCount: number;
  referredOrdersCount: number;
  totalCommissionEarned: number;
}

export type ApplicationStatus =
  | "Not Applied"
  | "Pending"
  | "Approved"
  | "Rejected";

export interface AmbassadorApplication {
  id: string;
  customerId: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  socialLinks: string;
  reason: string;
  experience?: string;
  status: Exclude<ApplicationStatus, "Not Applied">;
  submittedAt: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface CustomerNotification {
  id: string;
  recipientEmail: string;
  title: string;
  message: string;
  type: "approved" | "rejected" | "info";
  createdAt: string;
  read: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  isDefault: boolean;
}

export type OrderStage =
  | "Order Placed"
  | "Order Confirmed"
  | "Manufacturer Processing"
  | "Production"
  | "Quality Check"
  | "Packaging"
  | "Dispatch"
  | "Delivery";

export interface OrderItemSummary {
  productId: string;
  name: string;
  category: CategoryName;
  img: string;
  qty: number;
  price: number;
  meta: string;
  uploadedPhoto?: UploadedCustomerPhoto;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerEmail?: string;
  customerName?: string;
  date: string;
  status: OrderStage;
  stageIndex: number; // 0 to 7
  items: OrderItemSummary[];
  subtotal: number;
  gst: number;
  total: number;
  paymentMethod: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  estimatedDispatch: string;
  referralCode?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName: string;
  author: string;
  city?: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  subject: string;
  orderId?: string;
  message: string;
  createdAt: string;
  status: "Received" | "In Review";
}
