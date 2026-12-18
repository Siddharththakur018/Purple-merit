"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const { logout } = useAuth();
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
              router.push("/dashboard/bookings");
            }}
          />
        </div>
      )
    );
  }

  return (
    <div className="fixed inset-0 z-[100] grid grid-cols-1 place-items-center bg-white/70 p-4 backdrop-blur-[4px]">
      <div
        role="dialog"
        data-profile-setup
        aria-modal="true"
        aria-labelledby="auth-title"
        className="max-h-[90dvh] w-full min-w-0 max-w-[440px] overflow-y-auto rounded-[20px] bg-white p-6 text-center shadow-2xl outline-none"
      >
        <button
          type="button"
          className="ml-auto mb-1 block cursor-pointer px-2 py-1 text-sm font-medium text-zinc-700 hover:underline"
          onClick={logout}
        >
          Log Out
        </button>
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
