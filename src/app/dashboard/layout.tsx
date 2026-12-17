"use client";

import "@fontsource-variable/inter";
import "./dashboard.css";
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
    <div className="dashboard flex min-h-dvh w-full flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 bg-white">{children}</main>
      <CallNotification />
    </div>
  );
}
