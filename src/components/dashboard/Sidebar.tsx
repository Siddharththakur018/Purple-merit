"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getProfile, type Profile } from "@/lib/demo-accounts";

import {
  House,
  CalendarDays,
  MessageCircleMore,
  ChartColumnIncreasing,
  Handshake,
  Zap,
  Images,
  Wallet,
  BookOpen,
  ChevronRight,
  ChevronsUpDown,
  Menu,
} from "lucide-react";
const groups = [
  [
    "Overview",
    [
      ["Home", House, "/dashboard"],
      ["Bookings", CalendarDays, "/dashboard/bookings"],
      ["Messages", MessageCircleMore],
      ["Analytics", ChartColumnIncreasing],
    ],
  ],
  [
    "Main",
    [
      ["Brands & Work", Handshake],
      ["DM Automation", Zap],
      ["Scheduling Posts", Images],
    ],
  ],
  [
    "More",
    [
      ["Wallet & Earnings", Wallet],
      ["Learn & Earn", BookOpen],
    ],
  ],
] as const;
function initials(profile: Profile | null, fallback: string) {
  if (profile && (profile.firstName || profile.lastName)) {
    return (
      `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`.toUpperCase() ||
      fallback
    );
  }
  return fallback;
}

function AvatarBadge({
  profile,
  size = "size-8",
}: {
  profile: Profile | null;
  size?: string;
}) {
  return (
    <span
      className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full bg-[#2b2b2b] text-xs text-white`}
    >
      {profile?.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profile.avatar} alt="" className="size-full object-cover" />
      ) : (
        initials(profile, "?")
      )}
    </span>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const { user, logout } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountButton = useRef<HTMLButtonElement>(null);

  const contact = user ? ("email" in user ? user.email : user.phone) : null;

  const profile = contact ? getProfile(contact) : null;
  const name = profile
    ? `${profile.firstName} ${profile.lastName}`.trim()
    : "Your account";
  const username = profile?.username ?? "you";

  return (
    <aside className="flex shrink-0 flex-col border border-[#c2bfbc] bg-(--soft) p-4 text-[#353343] md:sticky md:top-0 md:h-dvh md:w-[clamp(222px,18.48vw,266px)] md:overflow-auto min-[768px]:px-3 md:py-6 min-[1301px]:px-5 [&_svg]:size-4 group-has-[[data-editing=true]]/dashboard:bg-white">
      <div className="flex items-center gap-2 font-bold">
        <span className="size-6 rounded-md bg-[#18171e]" />
        Creators.app
        <button
          aria-label="Menu"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="ml-auto md:hidden"
        >
          <Menu />
        </button>
      </div>
      <div
        className={
          expanded ? "flex flex-1 flex-col" : "hidden flex-1 flex-col md:flex"
        }
      >
        <div className="mt-6 mb-[14px] text-xs uppercase text-[#6d6c79]">
          Your website
        </div>
        <Link
          href="/"
          className="flex min-h-14 items-center gap-2.5 rounded-xl border border-(--line) bg-white px-[11px] py-2.5 text-[13px]"
        >
          <AvatarBadge profile={profile} />
          <span className="truncate">creators.app/{username}</span>
          <ChevronRight className="ml-auto" />
        </Link>
        {groups.map(([title, items]) => (
          <nav key={title}>
            <div className="my-2 mt-6 px-2.5 text-xs uppercase text-[#6d6c79]">
              {title}
            </div>
            {items.map(([label, Icon, href]) => {
              const content = (
                <>
                  <Icon />
                  {label}
                  {label === "Brands & Work" && (
                    <span className="ml-auto grid size-[18px] place-items-center rounded-full bg-[#eb454c] text-xs text-white">
                      3
                    </span>
                  )}
                </>
              );
              return href ? (
                <Link
                  key={label}
                  href={href}
                  className="flex h-11 items-center gap-2.5 rounded-lg px-2.5 aria-[current=page]:border aria-[current=page]:border-(--line) aria-[current=page]:bg-white group-has-[[data-editing=true]]/dashboard:aria-[current=page]:border-0 group-has-[[data-editing=true]]/dashboard:aria-[current=page]:bg-[#f0eeeb]"
                  onClick={() => setExpanded(false)}
                  aria-current={
                    href === "/dashboard"
                      ? pathname === href
                        ? "page"
                        : undefined
                      : pathname.startsWith(href)
                        ? "page"
                        : undefined
                  }
                >
                  {content}
                </Link>
              ) : (
                <span
                  key={label}
                  className="flex h-11 items-center gap-2.5 rounded-lg px-2.5"
                >
                  {content}
                </span>
              );
            })}
          </nav>
        ))}
        <div
          className="relative mt-auto pt-6"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setAccountOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setAccountOpen(false);
              accountButton.current?.focus();
            }
          }}
        >
          <button
            type="button"
            ref={accountButton}
            aria-expanded={accountOpen}
            aria-controls="account-actions"
            onClick={() => setAccountOpen(!accountOpen)}
            className="flex w-full text-left min-h-14 items-center gap-3 rounded-xl border border-(--line) bg-white px-[11px] py-2.5 text-[13px]"
          >
            <AvatarBadge profile={profile} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{name}</span>
              <span className="mt-1 block truncate text-[11px] text-[#6d6c79]">
                {contact}
              </span>
            </span>
            <ChevronsUpDown className="ml-auto" />
          </button>
          <div
            id="account-actions"
            hidden={!accountOpen}
            className="absolute inset-x-0 bottom-[calc(100%-16px)] rounded-xl border border-(--line) bg-white p-1 text-sm shadow-lg"
          >
            <Link
              className="block rounded-lg px-3 py-2 hover:bg-(--soft)"
              href="/"
            >
              Visit homepage
            </Link>
            <button
              type="button"
              className="w-full rounded-lg px-3 py-2 text-left hover:bg-(--soft)"
              onClick={logout}
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
