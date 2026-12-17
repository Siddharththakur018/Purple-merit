"use client";

import { useState } from "react";

const colors = [
  { id: "purple", label: "Purple", swatch: "#6d5cf0" },
  { id: "charcoal", label: "Charcoal", swatch: "#1f1f1f" },
  { id: "orange", label: "Orange", swatch: "#f0702d" },
  { id: "red", label: "Red", swatch: "#e0392f" },
];

const fonts = ["Geist", "Figtree", "DM Sans", "Urbanist"];

export default function WebsiteSetup({ profile, onDone }: {
  profile: { firstName: string; lastName: string; username: string; avatar: string | null };
  onDone: (theme: { color: string; font: string }) => void;
}) {
  const [color, setColor] = useState(colors[0]);
  const [font, setFont] = useState(fonts[0]);

  function finish() {
    onDone({ color: color.id, font });
  }

  const displayName = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 text-center sm:px-8">
      <h2 id="auth-title" className="text-2xl font-bold text-zinc-900">Here&apos;s your website</h2>
      <p className="mt-1 text-sm text-zinc-600">Preview and customize the look — you can always change this later.</p>

      <div className="mt-6 grid gap-4 text-left lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-zinc-200" style={{ fontFamily: font }}>
          <div className="flex items-center gap-1.5 border-b border-zinc-100 bg-zinc-50 px-3 py-2">
            <span aria-hidden="true" className="size-2 rounded-full bg-zinc-300" />
            <span aria-hidden="true" className="size-2 rounded-full bg-zinc-300" />
            <span aria-hidden="true" className="size-2 rounded-full bg-zinc-300" />
            <span className="ml-2 truncate text-xs text-zinc-500">creators.app/{profile.username}</span>
          </div>
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-2.5 text-xs">
            <div className="flex gap-4 text-zinc-600">
              <span className="-mb-2.5 border-b-2 border-zinc-900 pb-2.5 font-semibold text-zinc-900">Home</span>
              <span>Exclusive</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-zinc-500">Log In</span>
              <span className="rounded px-2.5 py-1 font-semibold text-white" style={{ background: color.swatch }}>Join</span>
            </div>
          </div>

          <div className="grid gap-3 p-3 sm:grid-cols-[200px_1fr_170px]">
            {/* Profile card */}
            <div className="overflow-hidden rounded-lg border border-zinc-100">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="h-24 w-full"
                  style={{ background: `linear-gradient(135deg, ${color.swatch}, #0f0f14)` }}
                />
                <div className="absolute left-1/2 top-16 size-14 -translate-x-1/2 overflow-hidden rounded-full bg-zinc-200 ring-4 ring-white">
                  {profile.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.avatar} alt="" className="size-full object-cover" />
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full p-2.5 text-zinc-400" fill="currentColor">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                    </svg>
                  )}
                </div>
              </div>
              <div className="px-3 pt-8 pb-3 text-center">
                <p className="flex items-center justify-center gap-1 truncate text-sm font-semibold text-zinc-900">
                  {displayName || "Your Name"}
                  <span aria-hidden="true" style={{ color: color.swatch }}>✓</span>
                </p>
                <p className="mt-1.5 text-[11px] leading-snug text-zinc-500">
                  Sharing behind-the-scenes, drops, and more for my community. New posts every week.{" "}
                  <span className="font-medium" style={{ color: color.swatch }}>see more</span>
                </p>
                <div className="mt-2.5 flex gap-1.5">
                  <button type="button" className="flex-1 cursor-default rounded py-1.5 text-[11px] font-semibold text-white" style={{ background: color.swatch }}>
                    Send Enquiry
                  </button>
                  <button type="button" className="flex-1 cursor-default rounded border border-zinc-200 py-1.5 text-[11px] font-semibold">
                    Connect
                  </button>
                </div>
              </div>
              <div className="border-t border-zinc-100 px-3 py-2.5">
                <p className="text-[10px] font-semibold text-zinc-500">Highlights</p>
                <div className="mt-1.5 flex gap-2">
                  {["Yoga", "Recipes", "Studio", "Q&A"].map((label) => (
                    <div key={label} className="grid place-items-center gap-1">
                      <span aria-hidden="true" className="size-7 rounded-full bg-zinc-100" />
                      <span className="w-9 truncate text-center text-[8px] text-zinc-500">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Content feed */}
            <div className="min-w-0">
              <div className="flex gap-1.5 text-[10px]">
                <span className="rounded-full px-2.5 py-1 font-semibold text-white" style={{ background: color.swatch }}>All</span>
                <span className="rounded-full border border-zinc-200 px-2.5 py-1 text-zinc-600">Members Only</span>
                <span className="rounded-full border border-zinc-200 px-2.5 py-1 text-zinc-600">Public</span>
              </div>

              <p className="mt-3 text-[10px] font-medium text-zinc-400">📌 Pinned · 1h ago</p>
              <div className="mt-1.5 grid grid-cols-[1.3fr_1fr] gap-1">
                <div aria-hidden="true" className="aspect-[4/3] rounded bg-zinc-100" />
                <div className="grid grid-rows-2 gap-1">
                  <div aria-hidden="true" className="rounded bg-zinc-100" />
                  <div aria-hidden="true" className="grid place-items-center rounded bg-zinc-800/80 text-[11px] font-semibold text-white">+3</div>
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-700">Sunday market haul + what&apos;s in my studio bag this week</p>

              <p className="mt-3 text-[10px] text-zinc-400">2h ago</p>
              <p className="mt-1 text-[11px] leading-snug text-zinc-700">
                Three things I wish someone told me before my first year of teaching yoga: your body will not look like
                your students&apos; bodies, rest is a practice not a reward, and the…{" "}
                <span className="font-medium" style={{ color: color.swatch }}>see more</span>
              </p>

              <div className="mt-3 grid grid-cols-2 gap-1">
                <div aria-hidden="true" className="aspect-square rounded bg-zinc-100" />
                <div className="grid grid-rows-2 gap-1">
                  <div aria-hidden="true" className="rounded bg-zinc-100" />
                  <div aria-hidden="true" className="rounded bg-zinc-100" />
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-700">Studio shoot</p>
              <p className="text-[10px] text-zinc-400">18h ago</p>
            </div>

            {/* Sidebar */}
            <div className="grid gap-2 self-start">
              <div className="rounded-lg p-2.5 text-white" style={{ background: color.swatch }}>
                <p className="text-[9px] font-semibold tracking-wide text-white/80 uppercase">Upcoming Event</p>
                <p className="mt-1 text-xs leading-snug font-semibold">Live Q&amp;A: Building a Slow Morning Routine</p>
                <button type="button" className="mt-2 cursor-default rounded bg-white px-2 py-1 text-[10px] font-semibold" style={{ color: color.swatch }}>
                  Set Reminder
                </button>
              </div>

              <div className="flex items-center justify-between px-0.5 text-[11px]">
                <p className="font-semibold text-zinc-900">Subscriptions</p>
                <span className="text-zinc-400">View all ›</span>
              </div>

              <div className="rounded-lg border border-zinc-200 p-2.5">
                <p className="text-xs font-semibold text-zinc-900">Community</p>
                <p className="text-[10px] text-zinc-500">₹199/mo</p>
                <p className="mt-0.5 text-[10px] text-zinc-400">Community posts &amp; Lives</p>
                <button type="button" className="mt-1.5 w-full cursor-default rounded py-1 text-[10px] font-semibold text-white" style={{ background: color.swatch }}>
                  Subscribe
                </button>
              </div>
              <div className="rounded-lg border border-zinc-200 p-2.5">
                <p className="text-xs font-semibold text-zinc-900">Inner Circle</p>
                <p className="text-[10px] text-zinc-500">₹599/mo</p>
                <p className="mt-0.5 text-[10px] text-zinc-400">Everything + 1:1 access</p>
                <button type="button" className="mt-1.5 w-full cursor-default rounded py-1 text-[10px] font-semibold text-white" style={{ background: color.swatch }}>
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 p-4">
          <h3 className="font-semibold text-zinc-900">Make it yours</h3>
          <p className="mt-1 text-xs text-zinc-500">Pick a look for your site. You can change this anytime.</p>

          <p className="mt-4 text-xs font-semibold text-zinc-700">Color</p>
          <div className="mt-2 flex gap-3">
            {colors.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.label}
                aria-pressed={c.id === color.id}
                onClick={() => setColor(c)}
                className="size-7 cursor-pointer rounded-full ring-2 ring-offset-2 ring-offset-white"
                style={{ background: c.swatch, ["--tw-ring-color" as string]: c.id === color.id ? c.swatch : "transparent" }}
              />
            ))}
          </div>

          <p className="mt-4 text-xs font-semibold text-zinc-700">Font</p>
          <div className="mt-2 grid gap-1.5">
            {fonts.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={f === font}
                onClick={() => setFont(f)}
                className={`cursor-pointer rounded-lg px-3 py-2 text-left text-sm ${f === font ? "border border-zinc-900" : "border border-transparent bg-zinc-100"}`}
                style={{ fontFamily: f }}
              >
                Aa  {f}
              </button>
            ))}
          </div>

          <ul className="mt-5 grid gap-2 text-xs text-zinc-600">
            <li>Post exclusive content for your subscribers</li>
            <li>Sell memberships &amp; one-off unlocks</li>
            <li>Replace every other bio link with this one</li>
          </ul>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={finish}
          className="cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold text-white"
          style={{ background: color.swatch }}
        >
          Complete Building the Website
        </button>
        <button
          type="button"
          onClick={finish}
          className="cursor-pointer rounded-lg border border-zinc-200 px-5 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
        >
          Skip to Dashboard
        </button>
      </div>
    </div>
  );
}
