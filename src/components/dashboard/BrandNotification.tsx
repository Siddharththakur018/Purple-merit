"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getRequests, hasNotified, markNotified } from "@/lib/bookings";

export default function BrandNotification() {
  const { user } = useAuth();
  const router = useRouter();
  const [visible, setVisible] = useState<{ id: string; from: string } | null>(
    null,
  );

  const contact = user ? ("email" in user ? user.email : user.phone) : null;

  useEffect(() => {
    if (!contact) return;
    const timer = setTimeout(() => {
      const pendingBrand = getRequests(contact).find(
        (r) =>
          r.kind === "brand" &&
          r.status === "pending" &&
          !hasNotified(contact, r.id),
      );
      if (pendingBrand)
        setVisible({ id: pendingBrand.id, from: pendingBrand.from });
    }, 4000);
    return () => clearTimeout(timer);
  }, [contact]);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (contact) markNotified(contact, visible.id);
        setVisible(null);
        router.push("/dashboard/bookings");
      }}
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 cursor-pointer rounded-full bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-xl ring-1 ring-zinc-200 hover:bg-zinc-50"
    >
      📣 {visible.from} wants a collab call
    </button>
  );
}
