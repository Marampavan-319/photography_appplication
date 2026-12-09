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
  DEFAULT_CART_ITEMS,
  DEFAULT_CUSTOMER_PROFILE,
  DEFAULT_ORDERS,
  DEFAULT_REVIEWS,
  DEFAULT_WISHLIST_IDS,
  DEMO_CUSTOMER_PROFILE,
  ORDER_STAGES,
  getProductById,
} from "@/data/catalogue";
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
  SESSION: "mp_customer_session_v1",
  PROFILE: "mp_customer_profile_v1",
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
  const [profile, setProfile] = useState<CustomerProfile>(DEFAULT_CUSTOMER_PROFILE);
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
      setIsLoggedIn(true);
      writeLS(STORAGE_KEYS.SESSION, true);

      if (trimmedEmail === DEMO_CUSTOMER_PROFILE.email) {
        setProfile(DEMO_CUSTOMER_PROFILE);
        writeLS(STORAGE_KEYS.PROFILE, DEMO_CUSTOMER_PROFILE);
        showToast(`Welcome back, ${DEMO_CUSTOMER_PROFILE.name}!`);
      } else {
        setProfile((prev) => {
          const next =
            prev.email.toLowerCase() === trimmedEmail
              ? prev
              : {
                  ...prev,
                  email: trimmedEmail,
                  name:
                    prev.email === DEFAULT_CUSTOMER_PROFILE.email &&
                    trimmedEmail !== DEFAULT_CUSTOMER_PROFILE.email
                      ? trimmedEmail.split("@")[0].replace(/[._]/g, " ")
                      : prev.name,
                };
          writeLS(STORAGE_KEYS.PROFILE, next);
          return next;
        });
        showToast("Signed in to your customer account.");
      }
      return { ok: true };
    },
    [showToast]
  );

  const loginDemo = useCallback(() => {
    setIsLoggedIn(true);
    setProfile(DEMO_CUSTOMER_PROFILE);
    writeLS(STORAGE_KEYS.SESSION, true);
    writeLS(STORAGE_KEYS.PROFILE, DEMO_CUSTOMER_PROFILE);
    showToast(`Signed in as ${DEMO_CUSTOMER_PROFILE.name} (Demo Customer)`);
  }, [showToast]);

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

      const nextProfile: CustomerProfile = {
        id: "cust-" + Date.now(),
        name,
        email,
        phone,
        city: "Bengaluru, Karnataka",
      };
      setIsLoggedIn(true);
      setProfile(nextProfile);
      writeLS(STORAGE_KEYS.SESSION, true);
      writeLS(STORAGE_KEYS.PROFILE, nextProfile);
      showToast(`Account created! Welcome, ${name}.`);
      return { ok: true };
    },
    [showToast]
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
        return next;
      });
      showToast("Profile details updated.");
    },
    [showToast]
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
    [cart, showToast]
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
