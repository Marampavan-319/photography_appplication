"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ManufacturerAuthRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/manufacturer/login");
  }, [router]);
  return null;
}
