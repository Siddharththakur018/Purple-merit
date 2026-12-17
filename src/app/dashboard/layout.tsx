"use client";

import "@fontsource-variable/inter";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/dashboard/Sidebar";
import CallNotification from "@/components/dashboard/CallNotification";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.replace("/");
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="grid min-h-dvh place-items-center text-sm text-zinc-500">
        Loading your dashboard…
      </div>
    );
  }

  return (
    <div className="group/dashboard [--ink:#18171e] [--muted:#60606d] [--light:#8c8b99] [--line:#e3e1e8] [--soft:#f5f6f9] has-[[data-editing=true]]:[--line:#e7e3df] has-[[data-editing=true]]:[--soft:#f4f2f0] font-['Inter_Variable',sans-serif] text-(--ink) bg-white tracking-[-0.018em] [&_svg]:stroke-[1.6] [&_svg]:shrink-0 [&_button:enabled]:cursor-pointer [&_select]:cursor-pointer [&_label:has(input[type=checkbox]:enabled)]:cursor-pointer [&_button:enabled:hover]:brightness-94 [&_a:hover]:brightness-94 flex min-h-dvh w-full flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 bg-white">{children}</main>
      <CallNotification />
    </div>
  );
}
