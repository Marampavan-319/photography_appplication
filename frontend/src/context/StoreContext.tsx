"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  DEFAULT_REVIEWS,
  DEMO_CUSTOMER_PROFILE,
  ORDER_STAGES,
  getProductById,
} from "@/data/catalogue";
import { isManufacturerCustomerActive, isProductPaused } from "@/lib/portal-data";
import type {
  CartItem,
  CustomerOrder,
  CustomerProfile,
  Product,
  ProductReview,
  SavedAddress,
  SupportTicket,
  UploadedCustomerPhoto,
} from "@/types/store";

const STORAGE_KEYS = {
  SESSION: "mp_customer_session_v2",
  PROFILE: "mp_customer_profile_v1",
  WISHLIST: "mp_wishlist_v1",
  CART: "mp_cart_v1",
  ADDRESSES: "mp_addresses_v1",
  ORDERS: "mp_orders_v1",
  REVIEWS: "mp_reviews_v1",
  TICKETS: "mp_support_tickets_v1",
} as const;

const EMPTY_CUSTOMER_PROFILE: CustomerProfile = {
  id: "guest",
  name: "",
  email: "",
  phone: "",
  city: "",
};

function accountStorageKey(key: string, email: string | null): string {
  const account = email ? encodeURIComponent(email.trim().toLowerCase()) : "guest";
  return `${key}:${account}`;
}

function createProfileForEmail(email: string): CustomerProfile {
  const normalizedEmail = email.trim().toLowerCase();
  const name = normalizedEmail
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return {
    id: `cust-${encodeURIComponent(normalizedEmail)}`,
    name,
    email: normalizedEmail,
    phone: "",
    city: "",
  };
}

interface ToastState {
  id: number;
  message: string;
  tone: "success" | "error" | "info";
}

interface StoreContextValue {
  hydrated: boolean;
  isLoggedIn: boolean;
  profile: CustomerProfile;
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
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<CustomerProfile>(EMPTY_CUSTOMER_PROFILE);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>(DEFAULT_REVIEWS);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const loadCustomerData = useCallback((email: string | null) => {
    const normalizedEmail = email?.trim().toLowerCase() || null;
    setProfile(
      normalizedEmail
        ? readLS<CustomerProfile>(
            accountStorageKey(STORAGE_KEYS.PROFILE, normalizedEmail),
            normalizedEmail === DEMO_CUSTOMER_PROFILE.email.toLowerCase()
              ? DEMO_CUSTOMER_PROFILE
              : createProfileForEmail(normalizedEmail)
          )
        : EMPTY_CUSTOMER_PROFILE
    );
    setWishlistIds(
      readLS<string[]>(accountStorageKey(STORAGE_KEYS.WISHLIST, normalizedEmail), [])
    );
    setCart(readLS<CartItem[]>(accountStorageKey(STORAGE_KEYS.CART, normalizedEmail), []));
    setAddresses(
      readLS<SavedAddress[]>(accountStorageKey(STORAGE_KEYS.ADDRESSES, normalizedEmail), [])
    );
    setOrders(
      readLS<CustomerOrder[]>(accountStorageKey(STORAGE_KEYS.ORDERS, normalizedEmail), [])
    );
    setTickets(
      readLS<SupportTicket[]>(accountStorageKey(STORAGE_KEYS.TICKETS, normalizedEmail), [])
    );
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const referralFromUrl = new URLSearchParams(window.location.search).get("ref");
      if (referralFromUrl) window.localStorage.setItem("mp_pending_referral_v1", referralFromUrl.trim());
      const savedEmail = readLS<string | null>(STORAGE_KEYS.SESSION, null);
      const storedSessionEmail =
        typeof savedEmail === "string" && savedEmail.includes("@")
          ? savedEmail.trim().toLowerCase()
          : null;
      const sessionEmail = storedSessionEmail && isManufacturerCustomerActive(storedSessionEmail)
        ? storedSessionEmail
        : null;
      if (storedSessionEmail && !sessionEmail) window.localStorage.removeItem(STORAGE_KEYS.SESSION);

      setAccountEmail(sessionEmail);
      setIsLoggedIn(Boolean(sessionEmail));
      loadCustomerData(sessionEmail);
      setReviews(readLS<ProductReview[]>(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS));
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadCustomerData]);

  useEffect(() => {
    if (!accountEmail) return;
    const refreshOrders = () => {
      setOrders(readLS<CustomerOrder[]>(accountStorageKey(STORAGE_KEYS.ORDERS, accountEmail), []));
    };
    window.addEventListener("mp-portal-data-updated", refreshOrders);
    window.addEventListener("storage", refreshOrders);
    return () => {
      window.removeEventListener("mp-portal-data-updated", refreshOrders);
      window.removeEventListener("storage", refreshOrders);
    };
  }, [accountEmail]);

  useEffect(() => {
    if (!accountEmail) return;
    const enforceAccountStatus = () => {
      if (isManufacturerCustomerActive(accountEmail)) return;
      window.localStorage.removeItem(STORAGE_KEYS.SESSION);
      setIsLoggedIn(false);
      setAccountEmail(null);
      loadCustomerData(null);
    };
    window.addEventListener("mp-portal-data-updated", enforceAccountStatus);
    window.addEventListener("storage", enforceAccountStatus);
    return () => {
      window.removeEventListener("mp-portal-data-updated", enforceAccountStatus);
      window.removeEventListener("storage", enforceAccountStatus);
    };
  }, [accountEmail, loadCustomerData]);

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
      if (!isManufacturerCustomerActive(trimmedEmail)) {
        return { ok: false, error: "This customer account is inactive. Please contact support." };
      }

      setAccountEmail(trimmedEmail);
      setIsLoggedIn(true);
      writeLS(STORAGE_KEYS.SESSION, trimmedEmail);
      loadCustomerData(trimmedEmail);

      const accountProfile = readLS<CustomerProfile>(
        accountStorageKey(STORAGE_KEYS.PROFILE, trimmedEmail),
        trimmedEmail === DEMO_CUSTOMER_PROFILE.email.toLowerCase()
          ? DEMO_CUSTOMER_PROFILE
          : createProfileForEmail(trimmedEmail)
      );
      writeLS(accountStorageKey(STORAGE_KEYS.PROFILE, trimmedEmail), accountProfile);
      setProfile(accountProfile);
      showToast(
        trimmedEmail === DEMO_CUSTOMER_PROFILE.email.toLowerCase()
          ? `Welcome back, ${DEMO_CUSTOMER_PROFILE.name}!`
          : "Signed in to your customer account."
      );
      return { ok: true };
    },
    [loadCustomerData, showToast]
  );

  const loginDemo = useCallback(() => {
    const email = DEMO_CUSTOMER_PROFILE.email.toLowerCase();
    if (!isManufacturerCustomerActive(email)) {
      showToast("This customer account is inactive. Please contact support.", "error");
      return;
    }
    setAccountEmail(email);
    setIsLoggedIn(true);
    writeLS(STORAGE_KEYS.SESSION, email);
    loadCustomerData(email);
    const demoProfile = readLS<CustomerProfile>(
      accountStorageKey(STORAGE_KEYS.PROFILE, email),
      DEMO_CUSTOMER_PROFILE
    );
    writeLS(accountStorageKey(STORAGE_KEYS.PROFILE, email), demoProfile);
    setProfile(demoProfile);
    showToast(`Signed in as ${demoProfile.name} (Demo Customer)`);
  }, [loadCustomerData, showToast]);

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
      if (!isManufacturerCustomerActive(email)) {
        return { ok: false, error: "This customer account is inactive. Please contact support." };
      }

      const pendingReferral = window.localStorage.getItem("mp_pending_referral_v1") || undefined;
      const nextProfile: CustomerProfile = {
        id: "cust-" + Date.now(),
        name,
        email,
        phone,
        city: "Bengaluru, Karnataka",
        referredBy: pendingReferral,
      };
      setAccountEmail(email);
      setIsLoggedIn(true);
      writeLS(STORAGE_KEYS.SESSION, email);
      writeLS(accountStorageKey(STORAGE_KEYS.PROFILE, email), nextProfile);
      loadCustomerData(email);
      setProfile(nextProfile);
      if (pendingReferral) window.localStorage.removeItem("mp_pending_referral_v1");
      showToast(`Account created! Welcome, ${name}.`);
      return { ok: true };
    },
    [loadCustomerData, showToast]
  );

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setAccountEmail(null);
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
    loadCustomerData(null);
    showToast("You have been logged out.", "info");
  }, [loadCustomerData, showToast]);

  const updateProfile = useCallback(
    (updated: Partial<CustomerProfile>) => {
      setProfile((prev) => {
        const next = { ...prev, ...updated };
        writeLS(accountStorageKey(STORAGE_KEYS.PROFILE, accountEmail), next);
        return next;
      });
      showToast("Profile details updated.");
    },
    [accountEmail, showToast]
  );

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
        writeLS(accountStorageKey(STORAGE_KEYS.WISHLIST, accountEmail), next);
        showToast(
          exists
            ? `Removed ${prod?.name ?? "item"} from Wishlist.`
            : `Saved ${prod?.name ?? "item"} to Wishlist.`,
          exists ? "info" : "success"
        );
        return next;
      });
    },
    [accountEmail, showToast]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      const prod = getProductById(productId);
      setWishlistIds((prev) => {
        const next = prev.filter((id) => id !== productId);
        writeLS(accountStorageKey(STORAGE_KEYS.WISHLIST, accountEmail), next);
        return next;
      });
      showToast(`Removed ${prod?.name ?? "item"} from Wishlist.`, "info");
    },
    [accountEmail, showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      qty = 1,
      options?: Record<string, string>,
      monogram?: string,
      uploadedPhoto?: UploadedCustomerPhoto
    ): { ok: boolean; error?: string } => {
      if (isProductPaused(product.id)) {
        const error = "This product is temporarily unavailable. Please choose another product.";
        showToast(error, "error");
        return { ok: false, error };
      }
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
        writeLS(accountStorageKey(STORAGE_KEYS.CART, accountEmail), next);
        return next;
      });

      showToast(`Added ${product.name} with your photo to Shopping Cart.`);
      return { ok: true };
    },
    [accountEmail, showToast]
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
        writeLS(accountStorageKey(STORAGE_KEYS.WISHLIST, accountEmail), next);
        return next;
      });
      showToast(`Moved ${product.name} to your Shopping Cart.`);
      return { ok: true };
    },
    [accountEmail, addToCart, showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) => {
      const next = prev.map((item) => {
        if (item.cartItemId !== cartItemId) return item;
        const nextQty = Math.max(1, item.qty + delta);
        return { ...item, qty: nextQty };
      });
      writeLS(accountStorageKey(STORAGE_KEYS.CART, accountEmail), next);
      return next;
    });
  }, [accountEmail]);

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCart((prev) => {
        const target = prev.find((i) => i.cartItemId === cartItemId);
        const next = prev.filter((i) => i.cartItemId !== cartItemId);
        writeLS(accountStorageKey(STORAGE_KEYS.CART, accountEmail), next);
        if (target) {
          showToast(`Removed ${target.name} from cart.`, "info");
        }
        return next;
      });
    },
    [accountEmail, showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    writeLS(accountStorageKey(STORAGE_KEYS.CART, accountEmail), []);
  }, [accountEmail]);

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
        writeLS(accountStorageKey(STORAGE_KEYS.ADDRESSES, accountEmail), next);
        return next;
      });
      showToast("Delivery address added.");
    },
    [accountEmail, showToast]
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
        writeLS(accountStorageKey(STORAGE_KEYS.ADDRESSES, accountEmail), next);
        return next;
      });
      showToast("Address updated.");
    },
    [accountEmail, showToast]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => {
        const filtered = prev.filter((a) => a.id !== id);
        if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
          filtered[0] = { ...filtered[0], isDefault: true };
        }
        writeLS(accountStorageKey(STORAGE_KEYS.ADDRESSES, accountEmail), filtered);
        return filtered;
      });
      showToast("Address removed.", "info");
    },
    [accountEmail, showToast]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => {
        const next = prev.map((a) => ({ ...a, isDefault: a.id === id }));
        writeLS(accountStorageKey(STORAGE_KEYS.ADDRESSES, accountEmail), next);
        return next;
      });
      showToast("Default delivery address updated.");
    },
    [accountEmail, showToast]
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
        referralCode: profile.referredBy,
      };

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        writeLS(accountStorageKey(STORAGE_KEYS.ORDERS, accountEmail), next);
        return next;
      });
      setCart([]);
      writeLS(accountStorageKey(STORAGE_KEYS.CART, accountEmail), []);
      showToast(`Order #${newOrder.orderNumber} confirmed!`);
      return newOrder;
    },
    [accountEmail, cart, profile.referredBy, showToast]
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
        writeLS(accountStorageKey(STORAGE_KEYS.ORDERS, accountEmail), next);
        return next;
      });
      showToast("Order tracking stage updated.");
    },
    [accountEmail, showToast]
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
        writeLS(accountStorageKey(STORAGE_KEYS.TICKETS, accountEmail), next);
        return next;
      });
      showToast(`Support ticket #${newTicket.id} received. Studio Care will reply shortly.`);
      return newTicket;
    },
    [accountEmail, showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        hydrated,
        isLoggedIn,
        profile,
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
