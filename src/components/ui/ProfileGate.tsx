"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getProfile, saveProfile, type Profile } from "@/lib/demo-accounts";
import ProfileCompletion from "./ProfileCompletion";
import WebsiteSetup from "./WebsiteSetup";

type PendingProfile = Pick<
  Profile,
  "firstName" | "lastName" | "username" | "avatar"
>;

export default function ProfileGate() {
  const { user, isLoading } = useAuth();

  const contact = user ? ("email" in user ? user.email : user.phone) : null;

  if (isLoading || !contact) return null;
  return <ProfileSetup key={contact} contact={contact} />;
}
function ProfileSetup({ contact }: { contact: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState(() => getProfile(contact));
  const [stage, setStage] = useState<"profile" | "website">("profile");
  const [pendingProfile, setPendingProfile] = useState<PendingProfile | null>(
    null,
  );

  if (profile) return null;
  if (stage === "website") {
    return (
      pendingProfile && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-white">
          <WebsiteSetup
            profile={pendingProfile}
            onDone={(theme) => {
              const complete: Profile = { ...pendingProfile, theme };
              saveProfile(contact, complete);
              setProfile(complete);
              if (!pathname.startsWith("/dashboard"))
                router.push("/dashboard/bookings");
            }}
          />
        </div>
      )
    );
  }

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="max-h-[90dvh] w-full max-w-[496px] overflow-y-auto rounded-[20px] bg-white text-center shadow-2xl"
      >
        <ProfileCompletion
          contact={contact}
          onContinue={(next) => {
            setPendingProfile(next);
            setStage("website");
          }}
        />
      </div>
    </div>
  );
}
