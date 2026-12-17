"use client";
import { panel, workspace } from "@/components/dashboard/styles";
import { useAuth } from "@/context/AuthContext";
import { getProfile } from "@/lib/demo-accounts";
export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;
  const name = getProfile("email" in user ? user.email : user.phone)?.firstName;
  const hour = new Date().getHours();
  return (
    <div className={workspace + " pt-8!"}>
      <h1>
        Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}
        {name ? ", " + name : ""}
      </h1>
      <p className="mt-6 mb-6 text-sm">
        Here’s what’s happening with your page today.
      </p>
      <div
        aria-hidden
        className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4"
      >
        {[0, 1, 2, 3].map((i) => (
          <div className={panel + " h-[110px]"} key={i}>
            <div className="h-2.5 w-[90px] rounded-full bg-[#d8d5d0]" />
            <div className="mt-2.5 h-[22px] w-[60px] rounded-md bg-(--line)" />
          </div>
        ))}
        {[0, 1].map((i) => (
          <div
            className={panel + " col-span-2 h-[380px] space-y-3"}
            key={"list" + i}
          >
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-2.5 w-[64%] rounded-full bg-(--line) odd:w-[64%] even:w-[44%] first:bg-[#d8d5d0]"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
