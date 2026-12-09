"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  DEFAULT_ADDRESSES,
  DEFAULT_AMBASSADORS,
  DEFAULT_AMBASSADOR_APPLICATIONS,
  DEFAULT_AMBASSADOR_PROFILE,
  DEFAULT_CART_ITEMS,
  DEFAULT_CUSTOMERS,
  DEFAULT_CUSTOMER_PROFILE,
  DEFAULT_ORDERS,
  DEFAULT_REVIEWS,
  DEFAULT_WISHLIST_IDS,
  DEMO_CUSTOMER_PROFILE,
  ORDER_STAGES,
  getProductById,
} from "@/data/catalogue";
import type {
  AmbassadorApplication,
  AmbassadorProfile,
  ApplicationStatus,
  CartItem,
  CustomerNotification,
  CustomerOrder,
  CustomerProfile,
  Product,
  ProductReview,
  SavedAddress,
  SupportTicket,
  UploadedCustomerPhoto,
} from "@/types/store";
import {
  DEFAULT_MFG_AUTH_DIGEST,
  DEFAULT_MFG_STUDIO_EMAIL,
  hashManufacturerSecret,
} from "@/lib/cryptoAuth";

const STORAGE_KEYS = {
  SESSION: "mp_customer_session_v1",
  PROFILE: "mp_customer_profile_v1",
  CUSTOMERS: "mp_customers_v1",
  AMB_SESSION: "mp_ambassador_session_v1",
  AMB_PROFILE: "mp_ambassador_profile_v1",
  AMBASSADORS: "mp_ambassadors_v1",
  AMB_APPLICATIONS: "mp_ambassador_applications_v1",
  NOTIFICATIONS: "mp_customer_notifications_v1",
  MFG_SESSION: "mp_manufacturer_session_v1",
  MFG_AUTH_DIGEST: "mp_manufacturer_auth_digest_v1",
  WISHLIST: "mp_wishlist_v1",
  CART: "mp_cart_v1",
  ADDRESSES: "mp_addresses_v1",
  ORDERS: "mp_orders_v1",
  REVIEWS: "mp_reviews_v1",
  TICKETS: "mp_support_tickets_v1",
} as const;

interface ToastState {
  id: number;
  message: string;
  tone: "success" | "error" | "info";
}

interface StoreContextValue {
  hydrated: boolean;
  isLoggedIn: boolean;
  profile: CustomerProfile;
  customers: CustomerProfile[];
  isAmbassadorLoggedIn: boolean;
  ambassadorProfile: AmbassadorProfile;
  ambassadors: AmbassadorProfile[];
  ambassadorApplications: AmbassadorApplication[];
  customerNotifications: CustomerNotification[];
  isManufacturerLoggedIn: boolean;
  manufacturerEmail: string;
  wishlistIds: string[];
  cart: CartItem[];
  addresses: SavedAddress[];
  orders: CustomerOrder[];
  reviews: ProductReview[];
  tickets: SupportTicket[];
  toast: ToastState | null;
  cartCount: number;
  wishlistCount: number;
  cartSubtotal: number;
  cartGst: number;
  cartTotal: number;
  showToast: (message: string, tone?: "success" | "error" | "info") => void;
  dismissToast: () => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginDemo: () => void;
  registerCustomer: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (updated: Partial<CustomerProfile>) => void;
  loginAmbassador: (
    email: string,
    password: string
  ) => { ok: boolean; error?: string };
  loginAmbassadorDemo: () => void;
  logoutAmbassador: () => void;
  updateAmbassadorProfile: (updated: Partial<AmbassadorProfile>) => void;
  loginManufacturer: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  loginManufacturerDemo: () => void;
  logoutManufacturer: () => void;
  resetManufacturerPassword: (params: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<{ ok: boolean; error?: string; message?: string }>;
  toggleCustomerStatus: (customerId: string) => {
    ok: boolean;
    error?: string;
  };
  toggleAmbassadorStatus: (ambassadorId: string) => {
    ok: boolean;
    error?: string;
  };
  submitAmbassadorApplication: (data: {
    fullName: string;
    email: string;
    phone: string;
    avatarUrl?: string;
    socialLinks: string;
    reason: string;
    experience?: string;
  }) => {
    ok: boolean;
    error?: string;
    application?: AmbassadorApplication;
  };
  reviewAmbassadorApplication: (
    applicationId: string,
    decision: "Approved" | "Rejected",
    reviewNotes?: string
  ) => { ok: boolean; error?: string };
  getCustomerApplicationStatus: (email: string) => {
    status: ApplicationStatus;
    latest?: AmbassadorApplication;
    history: AmbassadorApplication[];
  };
  markNotificationsReadForEmail: (email: string) => void;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  moveWishlistToCart: (
    productId: string,
    options?: Record<string, string>,
    monogram?: string,
    uploadedPhoto?: UploadedCustomerPhoto
  ) => { ok: boolean; error?: string };
  addToCart: (
    product: Product,
    qty?: number,
    options?: Record<string, string>,
    monogram?: string,
    uploadedPhoto?: UploadedCustomerPhoto
  ) => { ok: boolean; error?: string };
  updateCartQty: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  addAddress: (addr: Omit<SavedAddress, "id">) => void;
  updateAddress: (id: string, addr: Partial<SavedAddress>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  placeOrder: (params: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryAddress: string;
    deliveryNotes?: string;
    paymentMethod: string;
  }) => CustomerOrder;
  advanceOrderStage: (orderId: string) => void;
  addReview: (review: {
    productId: string;
    productName: string;
    author: string;
    city?: string;
    rating: number;
    comment: string;
  }) => void;
  addSupportTicket: (ticket: {
    name: string;
    email: string;
    subject: string;
    orderId?: string;
    message: string;
  }) => SupportTicket;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profile, setProfile] = useState<CustomerProfile>(DEFAULT_CUSTOMER_PROFILE);
  const [customers, setCustomers] = useState<CustomerProfile[]>(DEFAULT_CUSTOMERS);
  const [isAmbassadorLoggedIn, setIsAmbassadorLoggedIn] = useState(false);
  const [ambassadorProfile, setAmbassadorProfile] = useState<AmbassadorProfile>(
    DEFAULT_AMBASSADOR_PROFILE
  );
  const [ambassadors, setAmbassadors] = useState<AmbassadorProfile[]>(
    DEFAULT_AMBASSADORS
  );
  const [ambassadorApplications, setAmbassadorApplications] = useState<
    AmbassadorApplication[]
  >(DEFAULT_AMBASSADOR_APPLICATIONS);
  const [customerNotifications, setCustomerNotifications] = useState<
    CustomerNotification[]
  >([]);
  const [isManufacturerLoggedIn, setIsManufacturerLoggedIn] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(DEFAULT_WISHLIST_IDS);
  const [cart, setCart] = useState<CartItem[]>(DEFAULT_CART_ITEMS);
  const [addresses, setAddresses] = useState<SavedAddress[]>(DEFAULT_ADDRESSES);
  const [orders, setOrders] = useState<CustomerOrder[]>(DEFAULT_ORDERS);
  const [reviews, setReviews] = useState<ProductReview[]>(DEFAULT_REVIEWS);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setIsLoggedIn(readLS<boolean>(STORAGE_KEYS.SESSION, false));
      setProfile(readLS<CustomerProfile>(STORAGE_KEYS.PROFILE, DEFAULT_CUSTOMER_PROFILE));
      setCustomers(readLS<CustomerProfile[]>(STORAGE_KEYS.CUSTOMERS, DEFAULT_CUSTOMERS));
      setIsAmbassadorLoggedIn(readLS<boolean>(STORAGE_KEYS.AMB_SESSION, false));
      setAmbassadorProfile(
        readLS<AmbassadorProfile>(STORAGE_KEYS.AMB_PROFILE, DEFAULT_AMBASSADOR_PROFILE)
      );
      setAmbassadors(
        readLS<AmbassadorProfile[]>(STORAGE_KEYS.AMBASSADORS, DEFAULT_AMBASSADORS)
      );
      setAmbassadorApplications(
        readLS<AmbassadorApplication[]>(
          STORAGE_KEYS.AMB_APPLICATIONS,
          DEFAULT_AMBASSADOR_APPLICATIONS
        )
      );
      setCustomerNotifications(
        readLS<CustomerNotification[]>(STORAGE_KEYS.NOTIFICATIONS, [])
      );
      setIsManufacturerLoggedIn(readLS<boolean>(STORAGE_KEYS.MFG_SESSION, false));
      setWishlistIds(readLS<string[]>(STORAGE_KEYS.WISHLIST, DEFAULT_WISHLIST_IDS));
      setCart(readLS<CartItem[]>(STORAGE_KEYS.CART, DEFAULT_CART_ITEMS));
      setAddresses(readLS<SavedAddress[]>(STORAGE_KEYS.ADDRESSES, DEFAULT_ADDRESSES));
      setOrders(readLS<CustomerOrder[]>(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS));
      setReviews(readLS<ProductReview[]>(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS));
      setTickets(readLS<SupportTicket[]>(STORAGE_KEYS.TICKETS, []));
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const showToast = useCallback(
    (message: string, tone: "success" | "error" | "info" = "success") => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const upsertCustomerRecord = useCallback((cust: CustomerProfile) => {
    setCustomers((prev) => {
      const idx = prev.findIndex(
        (c) =>
          c.id === cust.id ||
          c.email.toLowerCase() === cust.email.toLowerCase()
      );
      const next =
        idx > -1
          ? prev.map((c, i) => (i === idx ? { ...c, ...cust } : c))
          : [cust, ...prev];
      writeLS(STORAGE_KEYS.CUSTOMERS, next);
      return next;
    });
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      const trimmedEmail = email.trim().toLowerCase();
      if (!trimmedEmail || !trimmedEmail.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (!password || password.trim().length < 4) {
        return {
          ok: false,
          error: "Password must be at least 4 characters.",
        };
      }

      const existing = customers.find(
        (c) => c.email.toLowerCase() === trimmedEmail
      );
      if (existing && existing.status === "Inactive") {
        return {
          ok: false,
          error:
            "This customer account is currently inactive. Please contact Bengaluru Studio Support.",
        };
      }

      setIsLoggedIn(true);
      writeLS(STORAGE_KEYS.SESSION, true);

      if (existing) {
        setProfile(existing);
        writeLS(STORAGE_KEYS.PROFILE, existing);
        showToast(`Welcome back, ${existing.name}!`);
      } else if (trimmedEmail === DEMO_CUSTOMER_PROFILE.email) {
        setProfile((prev) => {
          const next = {
            ...DEMO_CUSTOMER_PROFILE,
            avatarUrl:
              prev.email === DEMO_CUSTOMER_PROFILE.email
                ? prev.avatarUrl
                : undefined,
          };
          writeLS(STORAGE_KEYS.PROFILE, next);
          upsertCustomerRecord(next);
          return next;
        });
        showToast(`Welcome back, ${DEMO_CUSTOMER_PROFILE.name}!`);
      } else {
        const today = new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
        const next: CustomerProfile = {
          id: "cust-" + Date.now(),
          name: trimmedEmail.split("@")[0].replace(/[._]/g, " "),
          email: trimmedEmail,
          phone: "+91 98450 00000",
          city: "Bengaluru, Karnataka",
          status: "Active",
          registeredAt: today,
        };
        setProfile(next);
        writeLS(STORAGE_KEYS.PROFILE, next);
        upsertCustomerRecord(next);
        showToast("Signed in to your customer account.");
      }
      return { ok: true };
    },
    [customers, showToast, upsertCustomerRecord]
  );

  const loginDemo = useCallback(() => {
    const existingDemo = customers.find(
      (c) => c.email.toLowerCase() === DEMO_CUSTOMER_PROFILE.email
    );
    if (existingDemo && existingDemo.status === "Inactive") {
      showToast(
        "Demo customer account was deactivated by Manufacturer Team. Reactivate in Customer Management or sign in with another account.",
        "error"
      );
      return;
    }
    setIsLoggedIn(true);
    writeLS(STORAGE_KEYS.SESSION, true);
    const resolved = existingDemo ?? DEMO_CUSTOMER_PROFILE;
    setProfile(resolved);
    writeLS(STORAGE_KEYS.PROFILE, resolved);
    upsertCustomerRecord(resolved);
    showToast(`Signed in as ${resolved.name} (Demo Customer)`);
  }, [customers, showToast, upsertCustomerRecord]);

  const registerCustomer = useCallback(
    (data: { name: string; email: string; phone: string; password: string }) => {
      const name = data.name.trim();
      const email = data.email.trim().toLowerCase();
      const phone = data.phone.trim();
      if (name.length < 2) {
        return { ok: false, error: "Please enter your full name." };
      }
      if (!email.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (phone.length < 7) {
        return { ok: false, error: "Please enter a valid phone number." };
      }
      if (data.password.length < 6) {
        return {
          ok: false,
          error: "Password must be at least 6 characters.",
        };
      }

      const today = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const nextProfile: CustomerProfile = {
        id: "cust-" + Date.now(),
        name,
        email,
        phone,
        city: "Bengaluru, Karnataka",
        status: "Active",
        registeredAt: today,
      };
      setIsLoggedIn(true);
      setProfile(nextProfile);
      writeLS(STORAGE_KEYS.SESSION, true);
      writeLS(STORAGE_KEYS.PROFILE, nextProfile);
      upsertCustomerRecord(nextProfile);
      showToast(`Account created! Welcome, ${name}.`);
      return { ok: true };
    },
    [showToast, upsertCustomerRecord]
  );

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    writeLS(STORAGE_KEYS.SESSION, false);
    showToast("You have been logged out.", "info");
  }, [showToast]);

  const updateProfile = useCallback(
    (updated: Partial<CustomerProfile>) => {
      setProfile((prev) => {
        const next = { ...prev, ...updated };
        writeLS(STORAGE_KEYS.PROFILE, next);
        upsertCustomerRecord(next);
        return next;
      });
      showToast("Profile details updated.");
    },
    [showToast, upsertCustomerRecord]
  );

  const loginAmbassador = useCallback(
    (email: string, password: string) => {
      const trimmedEmail = email.trim().toLowerCase();
      if (!trimmedEmail || !trimmedEmail.includes("@")) {
        return { ok: false, error: "Please enter a valid partner email address." };
      }
      if (!password || password.trim().length < 4) {
        return {
          ok: false,
          error: "Password must be at least 4 characters.",
        };
      }

      const approvedAmb = ambassadors.find(
        (a) => a.email.toLowerCase() === trimmedEmail
      );
      if (!approvedAmb) {
        const pendingApp = ambassadorApplications.find(
          (ap) => ap.email.toLowerCase() === trimmedEmail && ap.status === "Pending"
        );
        if (pendingApp) {
          return {
            ok: false,
            error:
              "Your Ambassador application is still Pending review by the Manufacturer Team. Access is granted once approved.",
          };
        }
        const rejectedApp = ambassadorApplications.find(
          (ap) => ap.email.toLowerCase() === trimmedEmail && ap.status === "Rejected"
        );
        if (rejectedApp) {
          return {
            ok: false,
            error:
              "Your Ambassador application was not approved. Please check your Customer Profile for review notes.",
          };
        }
        return {
          ok: false,
          error:
            "No approved Ambassador account found for this email. Apply via Apply Ambassador or use Demo Ambassador Login.",
        };
      }

      if (approvedAmb.status === "Inactive") {
        return {
          ok: false,
          error:
            "This Ambassador account is currently Inactive. Please contact the Manufacturer Team.",
        };
      }

      setIsAmbassadorLoggedIn(true);
      writeLS(STORAGE_KEYS.AMB_SESSION, true);
      setAmbassadorProfile(approvedAmb);
      writeLS(STORAGE_KEYS.AMB_PROFILE, approvedAmb);
      showToast(`Signed in to Ambassador Portal as ${approvedAmb.name}.`);
      return { ok: true };
    },
    [ambassadorApplications, ambassadors, showToast]
  );

  const loginAmbassadorDemo = useCallback(() => {
    const existingDemo = ambassadors.find(
      (a) => a.email.toLowerCase() === DEFAULT_AMBASSADOR_PROFILE.email
    );
    if (existingDemo && existingDemo.status === "Inactive") {
      showToast(
        "Demo Ambassador account is currently Inactive. Reactivate in Manufacturer Ambassador Management.",
        "error"
      );
      return;
    }
    const resolved = existingDemo ?? DEFAULT_AMBASSADOR_PROFILE;
    setIsAmbassadorLoggedIn(true);
    writeLS(STORAGE_KEYS.AMB_SESSION, true);
    setAmbassadorProfile(resolved);
    writeLS(STORAGE_KEYS.AMB_PROFILE, resolved);
    showToast(`Signed in as ${resolved.name} (Ambassador)`);
  }, [ambassadors, showToast]);

  const logoutAmbassador = useCallback(() => {
    setIsAmbassadorLoggedIn(false);
    writeLS(STORAGE_KEYS.AMB_SESSION, false);
    showToast("Signed out of Ambassador Portal.", "info");
  }, [showToast]);

  const updateAmbassadorProfile = useCallback(
    (updated: Partial<AmbassadorProfile>) => {
      setAmbassadorProfile((prev) => {
        const next = { ...prev, ...updated };
        writeLS(STORAGE_KEYS.AMB_PROFILE, next);
        setAmbassadors((list) => {
          const updatedList = list.map((a) =>
            a.id === next.id || a.email.toLowerCase() === next.email.toLowerCase()
              ? { ...a, ...next }
              : a
          );
          writeLS(STORAGE_KEYS.AMBASSADORS, updatedList);
          return updatedList;
        });
        return next;
      });
      showToast("Ambassador profile updated.");
    },
    [showToast]
  );

  const loginManufacturer = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const normalized = email.trim().toLowerCase();
      if (normalized !== DEFAULT_MFG_STUDIO_EMAIL) {
        return {
          ok: false,
          error: `Unrecognized studio account. Sign in with ${DEFAULT_MFG_STUDIO_EMAIL}.`,
        };
      }
      if (!password.trim()) {
        return {
          ok: false,
          error: "Enter your Manufacturer Team password.",
        };
      }
      const hashed = await hashManufacturerSecret(normalized, password);
      if (!hashed.ok) {
        return { ok: false, error: hashed.error };
      }
      const storedDigest = readLS<string>(
        STORAGE_KEYS.MFG_AUTH_DIGEST,
        DEFAULT_MFG_AUTH_DIGEST
      );
      if (hashed.digest !== storedDigest) {
        return {
          ok: false,
          error: "Invalid studio password. Use Demo Sign In if you need demo access.",
        };
      }
      setIsManufacturerLoggedIn(true);
      writeLS(STORAGE_KEYS.MFG_SESSION, true);
      showToast("Authorized as Manufacturer Team.");
      return { ok: true };
    },
    [showToast]
  );

  const loginManufacturerDemo = useCallback(() => {
    setIsManufacturerLoggedIn(true);
    writeLS(STORAGE_KEYS.MFG_SESSION, true);
    showToast("Signed in as Manufacturer Team (Bengaluru Lab).");
  }, [showToast]);

  const logoutManufacturer = useCallback(() => {
    setIsManufacturerLoggedIn(false);
    writeLS(STORAGE_KEYS.MFG_SESSION, false);
    showToast("Signed out of Manufacturer Team.", "info");
  }, [showToast]);

  const resetManufacturerPassword = useCallback(
    async (params: {
      currentPassword: string;
      newPassword: string;
      confirmPassword: string;
    }): Promise<{ ok: boolean; error?: string; message?: string }> => {
      if (!isManufacturerLoggedIn) {
        return {
          ok: false,
          error:
            "Manufacturer Team authorization is required before updating account security settings.",
        };
      }
      if (!params.currentPassword.trim()) {
        return { ok: false, error: "Current Password is required." };
      }
      if (!params.newPassword.trim()) {
        return { ok: false, error: "New Password cannot be empty." };
      }
      if (params.newPassword.length < 8) {
        return {
          ok: false,
          error: "New Password must be at least 8 characters long.",
        };
      }
      if (!params.confirmPassword.trim()) {
        return { ok: false, error: "Please confirm your New Password." };
      }
      if (params.newPassword !== params.confirmPassword) {
        return {
          ok: false,
          error: "New Password and Confirm New Password do not match.",
        };
      }
      if (params.newPassword === params.currentPassword) {
        return {
          ok: false,
          error: "New Password must be different from your Current Password.",
        };
      }

      const currHash = await hashManufacturerSecret(
        DEFAULT_MFG_STUDIO_EMAIL,
        params.currentPassword
      );
      if (!currHash.ok) {
        return { ok: false, error: currHash.error };
      }
      const storedDigest = readLS<string>(
        STORAGE_KEYS.MFG_AUTH_DIGEST,
        DEFAULT_MFG_AUTH_DIGEST
      );
      if (currHash.digest !== storedDigest) {
        return {
          ok: false,
          error: "Current Password is incorrect.",
        };
      }

      const nextHash = await hashManufacturerSecret(
        DEFAULT_MFG_STUDIO_EMAIL,
        params.newPassword
      );
      if (!nextHash.ok) {
        return { ok: false, error: nextHash.error };
      }

      writeLS(STORAGE_KEYS.MFG_AUTH_DIGEST, nextHash.digest);
      const msg =
        "Manufacturer password digest updated locally via Web Crypto SHA-256 (no plain-text password stored). Demo note: Without a backend authentication server, this update applies only to this browser session's LocalStorage verification.";
      showToast("Manufacturer demo password digest updated.");
      return { ok: true, message: msg };
    },
    [isManufacturerLoggedIn, showToast]
  );

  const toggleCustomerStatus = useCallback(
    (customerId: string): { ok: boolean; error?: string } => {
      if (!isManufacturerLoggedIn) {
        const err = "Manufacturer Team authorization required to change account status.";
        showToast(err, "error");
        return { ok: false, error: err };
      }
      const found = customers.find((c) => c.id === customerId);
      if (!found) {
        return { ok: false, error: "Customer not found." };
      }
      const nextStatus: "Active" | "Inactive" =
        found.status === "Active" ? "Inactive" : "Active";
      const targetEmail = found.email;
      setCustomers((prev) => {
        const next = prev.map((c) =>
          c.id === customerId ? { ...c, status: nextStatus } : c
        );
        writeLS(STORAGE_KEYS.CUSTOMERS, next);
        return next;
      });
      if (
        targetEmail &&
        profile.email.toLowerCase() === targetEmail.toLowerCase()
      ) {
        setProfile((prev) => {
          const updated = { ...prev, status: nextStatus };
          writeLS(STORAGE_KEYS.PROFILE, updated);
          return updated;
        });
        if (nextStatus === "Inactive") {
          setIsLoggedIn(false);
          writeLS(STORAGE_KEYS.SESSION, false);
        }
      }
      showToast(`Customer account marked ${nextStatus}.`);
      return { ok: true };
    },
    [customers, isManufacturerLoggedIn, profile.email, showToast]
  );

  const toggleAmbassadorStatus = useCallback(
    (ambassadorId: string): { ok: boolean; error?: string } => {
      if (!isManufacturerLoggedIn) {
        const err = "Manufacturer Team authorization required to change ambassador status.";
        showToast(err, "error");
        return { ok: false, error: err };
      }
      const found = ambassadors.find((a) => a.id === ambassadorId);
      if (!found) {
        return { ok: false, error: "Ambassador not found." };
      }
      const nextStatus: "Active" | "Inactive" =
        found.status === "Active" ? "Inactive" : "Active";
      const targetEmail = found.email;
      setAmbassadors((prev) => {
        const next = prev.map((a) =>
          a.id === ambassadorId ? { ...a, status: nextStatus } : a
        );
        writeLS(STORAGE_KEYS.AMBASSADORS, next);
        return next;
      });
      if (
        targetEmail &&
        ambassadorProfile.email.toLowerCase() === targetEmail.toLowerCase()
      ) {
        setAmbassadorProfile((prev) => {
          const updated = { ...prev, status: nextStatus };
          writeLS(STORAGE_KEYS.AMB_PROFILE, updated);
          return updated;
        });
        if (nextStatus === "Inactive") {
          setIsAmbassadorLoggedIn(false);
          writeLS(STORAGE_KEYS.AMB_SESSION, false);
        }
      }
      showToast(`Ambassador account marked ${nextStatus}.`);
      return { ok: true };
    },
    [ambassadorProfile.email, ambassadors, isManufacturerLoggedIn, showToast]
  );

  const submitAmbassadorApplication = useCallback(
    (data: {
      fullName: string;
      email: string;
      phone: string;
      avatarUrl?: string;
      socialLinks: string;
      reason: string;
      experience?: string;
    }): {
      ok: boolean;
      error?: string;
      application?: AmbassadorApplication;
    } => {
      const email = data.email.trim().toLowerCase();
      if (data.fullName.trim().length < 2) {
        return { ok: false, error: "Please enter your full name." };
      }
      if (!email.includes("@")) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (data.phone.trim().length < 7) {
        return { ok: false, error: "Please enter a valid phone number." };
      }
      if (!data.socialLinks.trim()) {
        return { ok: false, error: "Please include your social media link(s)." };
      }
      if (data.reason.trim().length < 10) {
        return {
          ok: false,
          error: "Please share your reason for becoming an Ambassador.",
        };
      }

      const hasPending = ambassadorApplications.some(
        (a) => a.email.toLowerCase() === email && a.status === "Pending"
      );
      if (hasPending) {
        return {
          ok: false,
          error:
            "You already have a Pending Ambassador application under review.",
        };
      }

      const alreadyApproved = ambassadors.some(
        (a) => a.email.toLowerCase() === email && a.status === "Active"
      );
      if (alreadyApproved) {
        return {
          ok: false,
          error: "Your account is already an approved Mindful Photography Ambassador.",
        };
      }

      const today = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      const app: AmbassadorApplication = {
        id: "app-" + Date.now(),
        customerId: profile.id,
        fullName: data.fullName.trim(),
        email,
        phone: data.phone.trim(),
        avatarUrl: data.avatarUrl || profile.avatarUrl,
        socialLinks: data.socialLinks.trim(),
        reason: data.reason.trim(),
        experience: data.experience?.trim() || undefined,
        status: "Pending",
        submittedAt: today,
      };

      setAmbassadorApplications((prev) => {
        const next = [app, ...prev];
        writeLS(STORAGE_KEYS.AMB_APPLICATIONS, next);
        return next;
      });

      showToast(
        "Ambassador application submitted to the Manufacturer Team for review."
      );
      return { ok: true, application: app };
    },
    [ambassadorApplications, ambassadors, profile.avatarUrl, profile.id, showToast]
  );

  const reviewAmbassadorApplication = useCallback(
    (
      applicationId: string,
      decision: "Approved" | "Rejected",
      reviewNotes?: string
    ): { ok: boolean; error?: string } => {
      if (!isManufacturerLoggedIn) {
        const err =
          "Manufacturer Team authorization required to review applications.";
        showToast(err, "error");
        return { ok: false, error: err };
      }

      const target = ambassadorApplications.find((a) => a.id === applicationId);
      if (!target) {
        return { ok: false, error: "Application not found." };
      }

      const today = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const notes = reviewNotes?.trim() || undefined;

      setAmbassadorApplications((prev) => {
        const next = prev.map((a) =>
          a.id === applicationId
            ? { ...a, status: decision, reviewedAt: today, reviewNotes: notes }
            : a
        );
        writeLS(STORAGE_KEYS.AMB_APPLICATIONS, next);
        return next;
      });

      if (decision === "Approved") {
        const firstToken =
          target.fullName
            .split(/\s+/)[0]
            .replace(/[^A-Za-z0-9]/g, "")
            .toUpperCase() || "PARTNER";
        const newAmb: AmbassadorProfile = {
          id: "amb-" + Date.now(),
          name: target.fullName,
          email: target.email.toLowerCase(),
          phone: target.phone,
          city: "Bengaluru, Karnataka",
          social: target.socialLinks,
          bio: target.reason,
          referralCode: `${firstToken}-MP10`,
          tier: "Gold Studio Partner (10% Commission)",
          avatarUrl: target.avatarUrl,
          status: "Active",
          registeredAt: today,
          referredCustomersCount: 0,
          referredOrdersCount: 0,
          totalCommissionEarned: 0,
        };

        setAmbassadors((prev) => {
          const existsIdx = prev.findIndex(
            (a) => a.email.toLowerCase() === target.email.toLowerCase()
          );
          const next =
            existsIdx > -1
              ? prev.map((a, i) =>
                  i === existsIdx ? { ...a, ...newAmb, id: a.id, status: "Active" as const } : a
                )
              : [newAmb, ...prev];
          writeLS(STORAGE_KEYS.AMBASSADORS, next);
          return next;
        });

        const notif: CustomerNotification = {
          id: "notif-" + Date.now(),
          recipientEmail: target.email.toLowerCase(),
          title: "Ambassador Application Approved",
          message: `Congratulations ${target.fullName}! The Manufacturer Team approved your Ambassador application. Your referral code is ${newAmb.referralCode}, and your Customer account & orders remain intact.`,
          type: "approved",
          createdAt: today,
          read: false,
        };
        setCustomerNotifications((prev) => {
          const next = [notif, ...prev];
          writeLS(STORAGE_KEYS.NOTIFICATIONS, next);
          return next;
        });

        showToast(`Approved ${target.fullName} as a Mindful Photography Ambassador.`);
      } else {
        const notif: CustomerNotification = {
          id: "notif-" + Date.now(),
          recipientEmail: target.email.toLowerCase(),
          title: "Ambassador Application Update",
          message: notes
            ? `Your Ambassador application was not approved at this time. Studio note: ${notes}`
            : "Your Ambassador application was not approved at this time. Your Customer account remains active.",
          type: "rejected",
          createdAt: today,
          read: false,
        };
        setCustomerNotifications((prev) => {
          const next = [notif, ...prev];
          writeLS(STORAGE_KEYS.NOTIFICATIONS, next);
          return next;
        });
        showToast(`Application for ${target.fullName} marked Rejected.`, "info");
      }

      return { ok: true };
    },
    [ambassadorApplications, isManufacturerLoggedIn, showToast]
  );

  const getCustomerApplicationStatus = useCallback(
    (email: string) => {
      const normalized = email.trim().toLowerCase();
      const history = ambassadorApplications.filter(
        (a) => a.email.toLowerCase() === normalized
      );
      const isActiveAmb = ambassadors.some(
        (a) => a.email.toLowerCase() === normalized && a.status === "Active"
      );
      if (isActiveAmb) {
        const approvedLatest =
          history.find((h) => h.status === "Approved") ?? history[0];
        return {
          status: "Approved" as ApplicationStatus,
          latest: approvedLatest,
          history,
        };
      }
      if (history.length === 0) {
        return { status: "Not Applied" as ApplicationStatus, history: [] };
      }
      return {
        status: history[0].status as ApplicationStatus,
        latest: history[0],
        history,
      };
    },
    [ambassadorApplications, ambassadors]
  );

  const markNotificationsReadForEmail = useCallback((email: string) => {
    const normalized = email.trim().toLowerCase();
    setCustomerNotifications((prev) => {
      const next = prev.map((n) =>
        n.recipientEmail.toLowerCase() === normalized ? { ...n, read: true } : n
      );
      writeLS(STORAGE_KEYS.NOTIFICATIONS, next);
      return next;
    });
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const prod = getProductById(productId);
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists
          ? prev.filter((id) => id !== productId)
          : [productId, ...prev];
        writeLS(STORAGE_KEYS.WISHLIST, next);
        showToast(
          exists
            ? `Removed ${prod?.name ?? "item"} from Wishlist.`
            : `Saved ${prod?.name ?? "item"} to Wishlist.`,
          exists ? "info" : "success"
        );
        return next;
      });
    },
    [showToast]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      const prod = getProductById(productId);
      setWishlistIds((prev) => {
        const next = prev.filter((id) => id !== productId);
        writeLS(STORAGE_KEYS.WISHLIST, next);
        return next;
      });
      showToast(`Removed ${prod?.name ?? "item"} from Wishlist.`, "info");
    },
    [showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      qty = 1,
      options?: Record<string, string>,
      monogram?: string,
      uploadedPhoto?: UploadedCustomerPhoto
    ): { ok: boolean; error?: string } => {
      if (!uploadedPhoto || !uploadedPhoto.dataUrl) {
        const error =
          "Please upload your photo before adding this product to cart.";
        showToast(error, "error");
        return { ok: false, error };
      }

      const resolvedOptions: Record<string, string> = options ?? {};
      if (!options) {
        product.optionGroups.forEach((grp) => {
          resolvedOptions[grp.label] = grp.choices[0];
        });
      }
      const cleanMonogram = monogram?.trim() || "";
      const metaParts = Object.values(resolvedOptions);
      if (cleanMonogram) {
        metaParts.push(`Monogram ("${cleanMonogram}")`);
      }
      const meta = metaParts.join(" · ");

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.meta === meta &&
            item.uploadedPhoto?.dataUrl === uploadedPhoto.dataUrl
        );
        let next: CartItem[];
        if (existingIndex > -1) {
          next = prev.map((item, idx) =>
            idx === existingIndex ? { ...item, qty: item.qty + qty } : item
          );
        } else {
          const newItem: CartItem = {
            cartItemId: `${product.id}-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 6)}`,
            productId: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            qty,
            img: product.img,
            meta,
            options: resolvedOptions,
            monogram: cleanMonogram || undefined,
            uploadedPhoto,
          };
          next = [newItem, ...prev];
        }
        writeLS(STORAGE_KEYS.CART, next);
        return next;
      });

      showToast(`Added ${product.name} with your photo to Shopping Cart.`);
      return { ok: true };
    },
    [showToast]
  );

  const moveWishlistToCart = useCallback(
    (
      productId: string,
      options?: Record<string, string>,
      monogram?: string,
      uploadedPhoto?: UploadedCustomerPhoto
    ): { ok: boolean; error?: string } => {
      const product = getProductById(productId);
      if (!product) return { ok: false, error: "Product not found." };
      const res = addToCart(product, 1, options, monogram, uploadedPhoto);
      if (!res.ok) return res;
      setWishlistIds((prev) => {
        const next = prev.filter((id) => id !== productId);
        writeLS(STORAGE_KEYS.WISHLIST, next);
        return next;
      });
      showToast(`Moved ${product.name} to your Shopping Cart.`);
      return { ok: true };
    },
    [addToCart, showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) => {
      const next = prev.map((item) => {
        if (item.cartItemId !== cartItemId) return item;
        const nextQty = Math.max(1, item.qty + delta);
        return { ...item, qty: nextQty };
      });
      writeLS(STORAGE_KEYS.CART, next);
      return next;
    });
  }, []);

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCart((prev) => {
        const target = prev.find((i) => i.cartItemId === cartItemId);
        const next = prev.filter((i) => i.cartItemId !== cartItemId);
        writeLS(STORAGE_KEYS.CART, next);
        if (target) {
          showToast(`Removed ${target.name} from cart.`, "info");
        }
        return next;
      });
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    writeLS(STORAGE_KEYS.CART, []);
  }, []);

  const addAddress = useCallback(
    (addr: Omit<SavedAddress, "id">) => {
      setAddresses((prev) => {
        const base = addr.isDefault
          ? prev.map((a) => ({ ...a, isDefault: false }))
          : prev;
        const next: SavedAddress[] = [
          ...base,
          { ...addr, id: "addr-" + Date.now() },
        ];
        writeLS(STORAGE_KEYS.ADDRESSES, next);
        return next;
      });
      showToast("Delivery address added.");
    },
    [showToast]
  );

  const updateAddress = useCallback(
    (id: string, addr: Partial<SavedAddress>) => {
      setAddresses((prev) => {
        const next = prev.map((a) => {
          if (addr.isDefault) {
            return a.id === id ? { ...a, ...addr, isDefault: true } : { ...a, isDefault: false };
          }
          return a.id === id ? { ...a, ...addr } : a;
        });
        writeLS(STORAGE_KEYS.ADDRESSES, next);
        return next;
      });
      showToast("Address updated.");
    },
    [showToast]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => {
        const filtered = prev.filter((a) => a.id !== id);
        if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
          filtered[0] = { ...filtered[0], isDefault: true };
        }
        writeLS(STORAGE_KEYS.ADDRESSES, filtered);
        return filtered;
      });
      showToast("Address removed.", "info");
    },
    [showToast]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => {
        const next = prev.map((a) => ({ ...a, isDefault: a.id === id }));
        writeLS(STORAGE_KEYS.ADDRESSES, next);
        return next;
      });
      showToast("Default delivery address updated.");
    },
    [showToast]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const wishlistCount = wishlistIds.length;
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const cartGst = Math.round(cartSubtotal * 0.12);
  const cartTotal = cartSubtotal + cartGst;

  const placeOrder = useCallback(
    (params: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      deliveryAddress: string;
      deliveryNotes?: string;
      paymentMethod: string;
    }): CustomerOrder => {
      const code = Math.floor(1000 + Math.random() * 9000);
      const today = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const gst = Math.round(subtotal * 0.12);
      const total = subtotal + gst;

      const newOrder: CustomerOrder = {
        id: "ord-" + Date.now(),
        orderNumber: `MP-2026-${code}`,
        customerId: profile.id,
        customerEmail: params.customerEmail || profile.email,
        customerName: params.customerName || profile.name,
        date: today,
        status: ORDER_STAGES[1], // Order Confirmed
        stageIndex: 1,
        items: cart.map((c) => ({
          productId: c.productId,
          name: c.name,
          category: c.category,
          img: c.img,
          qty: c.qty,
          price: c.price,
          meta: c.meta,
          uploadedPhoto: c.uploadedPhoto,
        })),
        subtotal,
        gst,
        total,
        paymentMethod: params.paymentMethod,
        deliveryAddress: params.deliveryAddress,
        deliveryNotes: params.deliveryNotes,
        estimatedDispatch: "4–5 business days · Insured Courier",
      };

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        writeLS(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      setCart([]);
      writeLS(STORAGE_KEYS.CART, []);
      showToast(`Order #${newOrder.orderNumber} confirmed!`);
      return newOrder;
    },
    [cart, profile.email, profile.id, profile.name, showToast]
  );

  const advanceOrderStage = useCallback(
    (orderId: string) => {
      setOrders((prev) => {
        const next = prev.map((ord) => {
          if (ord.id !== orderId) return ord;
          const nextIdx = Math.min(ORDER_STAGES.length - 1, ord.stageIndex + 1);
          return {
            ...ord,
            stageIndex: nextIdx,
            status: ORDER_STAGES[nextIdx],
          };
        });
        writeLS(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      showToast("Order tracking stage updated.");
    },
    [showToast]
  );

  const addReview = useCallback(
    (review: {
      productId: string;
      productName: string;
      author: string;
      city?: string;
      rating: number;
      comment: string;
    }) => {
      const today = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const newRev: ProductReview = {
        id: "rev-" + Date.now(),
        productId: review.productId,
        productName: review.productName,
        author: review.author.trim() || profile.name,
        city: review.city || "Bengaluru",
        rating: review.rating,
        comment: review.comment.trim(),
        date: today,
        verified: true,
      };
      setReviews((prev) => {
        const next = [newRev, ...prev];
        writeLS(STORAGE_KEYS.REVIEWS, next);
        return next;
      });
      showToast("Thank you! Your review has been published.");
    },
    [profile.name, showToast]
  );

  const addSupportTicket = useCallback(
    (ticket: {
      name: string;
      email: string;
      subject: string;
      orderId?: string;
      message: string;
    }): SupportTicket => {
      const newTicket: SupportTicket = {
        id: "SUP-" + Math.floor(1000 + Math.random() * 9000),
        name: ticket.name.trim(),
        email: ticket.email.trim(),
        subject: ticket.subject.trim(),
        orderId: ticket.orderId?.trim() || undefined,
        message: ticket.message.trim(),
        createdAt: new Date().toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: "Received",
      };
      setTickets((prev) => {
        const next = [newTicket, ...prev];
        writeLS(STORAGE_KEYS.TICKETS, next);
        return next;
      });
      showToast(`Support ticket #${newTicket.id} received. Studio Care will reply shortly.`);
      return newTicket;
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        hydrated,
        isLoggedIn,
        profile,
        customers,
        isAmbassadorLoggedIn,
        ambassadorProfile,
        ambassadors,
        ambassadorApplications,
        customerNotifications,
        isManufacturerLoggedIn,
        manufacturerEmail: DEFAULT_MFG_STUDIO_EMAIL,
        wishlistIds,
        cart,
        addresses,
        orders,
        reviews,
        tickets,
        toast,
        cartCount,
        wishlistCount,
        cartSubtotal,
        cartGst,
        cartTotal,
        showToast,
        dismissToast,
        login,
        loginDemo,
        registerCustomer,
        logout,
        updateProfile,
        loginAmbassador,
        loginAmbassadorDemo,
        logoutAmbassador,
        updateAmbassadorProfile,
        loginManufacturer,
        loginManufacturerDemo,
        logoutManufacturer,
        resetManufacturerPassword,
        toggleCustomerStatus,
        toggleAmbassadorStatus,
        submitAmbassadorApplication,
        reviewAmbassadorApplication,
        getCustomerApplicationStatus,
        markNotificationsReadForEmail,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        moveWishlistToCart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        placeOrder,
        advanceOrderStage,
        addReview,
        addSupportTicket,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}
