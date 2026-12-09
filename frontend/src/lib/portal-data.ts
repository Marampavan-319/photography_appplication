import type { CustomerOrder, CustomerProfile } from "@/types/store";

export const AMBASSADOR_APPLICATIONS_KEY = "mp_ambassador_applications_v1";
export const APPROVED_AMBASSADORS_KEY = "mp_approved_ambassadors_v1";
export const PAUSED_PRODUCTS_KEY = "mp_paused_products_v1";
export const CUSTOMER_PROFILE_PREFIX = "mp_customer_profile_v1:";
export const CUSTOMER_ORDERS_PREFIX = "mp_orders_v1:";
export const CUSTOMER_STATUS_PREFIX = "mp_customer_status_v1:";

export type ApplicationStatus = "Pending" | "Approved" | "Rejected";

export type SharedAmbassadorApplication = {
  id: string;
  name: string;
  email: string;
  phone: string;
  social: string;
  about: string;
  submittedAt: string;
  status: ApplicationStatus;
  ambassadorAccountId?: string;
  referralCode?: string;
  temporaryPassword?: string;
};

export type ApprovedAmbassador = {
  id: string;
  name: string;
  email: string;
  password: string;
  referralCode: string;
  approvedAt: string;
  applicationId: string;
  active?: boolean;
};

export type ManufacturerCustomer = CustomerProfile & {
  status: "Active" | "Inactive";
  orderCount: number;
  totalSpend: number;
};

export type ManufacturerOrder = CustomerOrder & {
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  referralCode?: string;
};

function parseArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value as T[] : [];
  } catch {
    return [];
  }
}

export function readApplications(): SharedAmbassadorApplication[] {
  if (typeof window === "undefined") return [];
  return parseArray<SharedAmbassadorApplication>(
    window.localStorage.getItem(AMBASSADOR_APPLICATIONS_KEY)
  );
}

export function writeApplications(applications: SharedAmbassadorApplication[]): void {
  window.localStorage.setItem(AMBASSADOR_APPLICATIONS_KEY, JSON.stringify(applications));
  window.dispatchEvent(new Event("mp-portal-data-updated"));
}

export function readApprovedAmbassadors(): ApprovedAmbassador[] {
  if (typeof window === "undefined") return [];
  return parseArray<ApprovedAmbassador>(
    window.localStorage.getItem(APPROVED_AMBASSADORS_KEY)
  );
}

export function listManufacturerCustomers(): ManufacturerCustomer[] {
  if (typeof window === "undefined") return [];
  const customers: ManufacturerCustomer[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith(CUSTOMER_PROFILE_PREFIX)) continue;
    try {
      const profile = JSON.parse(window.localStorage.getItem(key) || "null") as CustomerProfile | null;
      if (!profile?.email) continue;
      const email = profile.email.trim().toLowerCase();
      if (seen.has(email)) continue;
      seen.add(email);
      const orders = parseArray<CustomerOrder>(
        window.localStorage.getItem(`${CUSTOMER_ORDERS_PREFIX}${encodeURIComponent(email)}`)
      );
      const status = window.localStorage.getItem(`${CUSTOMER_STATUS_PREFIX}${encodeURIComponent(email)}`) === "Inactive"
        ? "Inactive"
        : "Active";
      customers.push({
        ...profile,
        status,
        orderCount: orders.length,
        totalSpend: orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0),
      });
    } catch {
      // Ignore malformed browser-demo records.
    }
  }

  return customers.sort((a, b) => a.name.localeCompare(b.name));
}

export function listManufacturerOrders(): ManufacturerOrder[] {
  if (typeof window === "undefined") return [];
  const orders: ManufacturerOrder[] = [];

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith(CUSTOMER_ORDERS_PREFIX)) continue;
    const encodedEmail = key.slice(CUSTOMER_ORDERS_PREFIX.length);
    const email = decodeURIComponent(encodedEmail);
    const profileKey = `${CUSTOMER_PROFILE_PREFIX}${encodedEmail}`;
    let profile: CustomerProfile | null = null;
    try {
      profile = JSON.parse(window.localStorage.getItem(profileKey) || "null") as CustomerProfile | null;
    } catch {
      profile = null;
    }
    const customerOrders = parseArray<CustomerOrder>(window.localStorage.getItem(key));
    customerOrders.forEach((order) => orders.push({
      ...order,
      customerEmail: email,
      customerName: profile?.name || email,
      customerPhone: profile?.phone || "",
      referralCode: profile?.referredBy,
    }));
  }

  return orders.sort((a, b) => b.id.localeCompare(a.id));
}

export function isManufacturerCustomerActive(email: string): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(`${CUSTOMER_STATUS_PREFIX}${encodeURIComponent(email.trim().toLowerCase())}`) !== "Inactive";
}

export function setManufacturerCustomerStatus(email: string, status: "Active" | "Inactive"): void {
  const normalizedEmail = email.trim().toLowerCase();
  window.localStorage.setItem(
    `${CUSTOMER_STATUS_PREFIX}${encodeURIComponent(normalizedEmail)}`,
    status
  );
  window.dispatchEvent(new Event("mp-portal-data-updated"));
}

export function advanceManufacturerOrder(order: ManufacturerOrder): CustomerOrder | null {
  const stages: CustomerOrder["status"][] = [
    "Order Placed",
    "Order Confirmed",
    "Manufacturer Processing",
    "Production",
    "Quality Check",
    "Packaging",
    "Dispatch",
    "Delivery",
  ];
  const currentIndex = Math.max(0, Math.min(stages.length - 1, order.stageIndex));
  const nextIndex = Math.min(stages.length - 1, currentIndex + 1);
  const key = `${CUSTOMER_ORDERS_PREFIX}${encodeURIComponent(order.customerEmail)}`;
  const stored = parseArray<CustomerOrder>(window.localStorage.getItem(key));
  let updatedOrder: CustomerOrder | null = null;
  const updated = stored.map((item) => {
    if (item.id !== order.id) return item;
    updatedOrder = { ...item, stageIndex: nextIndex, status: stages[nextIndex] };
    return updatedOrder;
  });
  if (!updatedOrder) return null;
  window.localStorage.setItem(key, JSON.stringify(updated));
  window.dispatchEvent(new Event("mp-portal-data-updated"));
  return updatedOrder;
}

export function approveAmbassadorApplication(applicationId: string): {
  application: SharedAmbassadorApplication | null;
  account: ApprovedAmbassador | null;
} {
  const applications = readApplications();
  const target = applications.find((item) => item.id === applicationId);
  if (!target || target.status !== "Pending") return { application: null, account: null };

  const existingAccounts = readApprovedAmbassadors();
  const existing = existingAccounts.find(
    (item) => item.email.toLowerCase() === target.email.toLowerCase()
  );
  if (existing) {
    const approved = { ...target, status: "Approved" as const, ambassadorAccountId: existing.id, referralCode: existing.referralCode };
    writeApplications(applications.map((item) => item.id === applicationId ? approved : item));
    return { application: approved, account: existing };
  }

  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  const id = `AMB-${Date.now().toString().slice(-6)}`;
  const account: ApprovedAmbassador = {
    id,
    name: target.name,
    email: target.email.trim().toLowerCase(),
    password: `MP-${suffix}-2026`,
    referralCode: `MP-${suffix}`,
    approvedAt: new Date().toISOString(),
    applicationId,
  };
  window.localStorage.setItem(
    APPROVED_AMBASSADORS_KEY,
    JSON.stringify([...existingAccounts, account])
  );
  const approved = {
    ...target,
    status: "Approved" as const,
    ambassadorAccountId: account.id,
    referralCode: account.referralCode,
    temporaryPassword: account.password,
  };
  writeApplications(applications.map((item) => item.id === applicationId ? approved : item));
  return { application: approved, account };
}

export function rejectAmbassadorApplication(applicationId: string): void {
  const applications = readApplications();
  writeApplications(applications.map((item) =>
    item.id === applicationId && item.status === "Pending"
      ? { ...item, status: "Rejected" }
      : item
  ));
}


export function setAmbassadorAccountStatus(ambassadorId: string, active: boolean): void {
  const accounts = readApprovedAmbassadors().map((account) =>
    account.id === ambassadorId ? { ...account, active } : account
  );
  window.localStorage.setItem(APPROVED_AMBASSADORS_KEY, JSON.stringify(accounts));
  window.dispatchEvent(new Event("mp-portal-data-updated"));
}

export function isProductPaused(productId: string): boolean {
  if (typeof window === "undefined") return false;
  return parseArray<string>(window.localStorage.getItem(PAUSED_PRODUCTS_KEY)).includes(productId);
}
