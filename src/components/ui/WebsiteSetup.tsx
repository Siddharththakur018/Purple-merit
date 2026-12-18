"use client";

import { CreditCard, ImageIcon, Link2 } from "lucide-react";
import { useState } from "react";

const colors = [
  { id: "purple", label: "Purple", accent: "[--accent:#6d5cf0]" },
  { id: "charcoal", label: "Charcoal", accent: "[--accent:#1f1f1f]" },
  { id: "orange", label: "Orange", accent: "[--accent:#f0702d]" },
  { id: "red", label: "Red", accent: "[--accent:#e0392f]" },
];

const fontClasses = {
  Geist: "font-[family-name:Geist]",
  Figtree: "font-[family-name:Figtree]",
  "DM Sans": "font-[family-name:DM_Sans]",
  Urbanist: "font-[family-name:Urbanist]",
};
const fonts = Object.keys(fontClasses) as (keyof typeof fontClasses)[];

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
    <div className={color.accent + " mx-auto w-[calc(100%-40px)] max-w-[1336px] py-14 text-center sm:w-[calc(100%-64px)] lg:w-[calc(100%-104px)]"}>
      <h2 id="auth-title" className="text-2xl font-bold text-zinc-900">Here&apos;s your website</h2>
      <p className="mt-1 text-sm text-zinc-600">Preview and customize the look — you can always change this later.</p>

      <div className="mt-6 grid gap-4 text-left lg:grid-cols-[minmax(0,796fr)_minmax(0,508fr)] lg:gap-8">
        <div className="min-w-0">
          <div className={fontClasses[font] + " overflow-hidden rounded-xl border border-zinc-200"}>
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
                <span className="rounded px-2.5 py-1 font-semibold text-white bg-(--accent)">Join</span>
              </div>
            </div>

            <div className="grid gap-3 p-3 sm:grid-cols-[200px_1fr_170px]">
              {/* Profile card */}
              <div className="overflow-hidden rounded-lg border border-zinc-100">
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="h-24 w-full bg-[linear-gradient(135deg,var(--accent),#0f0f14)]"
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
                    <span aria-hidden="true" className="text-(--accent)">✓</span>
                  </p>
                  <p className="mt-1.5 text-[11px] leading-snug text-zinc-500">
                    Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good, one mindful step at a time{" "}
                    <span className="font-medium text-(--accent)">see more</span>
                  </p>
                  <div className="mt-2.5 flex gap-1.5">
                    <button type="button" className="flex-1 cursor-default rounded py-1.5 text-[11px] font-semibold text-white bg-(--accent)">
                      Send Enquiry
                    </button>
                    <button type="button" className="flex-1 cursor-default rounded border border-zinc-200 py-1.5 text-[11px] font-semibold">
                      Connect
                    </button>
                  </div>
                </div>
                <div className="border-t border-zinc-100 px-3 py-2.5">
                  <p className="text-[10px] font-semibold text-zinc-500">Highlights</p>
                  <div className="mt-1.5 grid grid-cols-5">
                    {["Yoga", "Recipes", "Studio", "Q&A", "Travel"].map((label) => (
                      <div key={label} className="grid place-items-center gap-1">
                        <span aria-hidden="true" className="size-7 rounded-full bg-zinc-100" />
                        <span className="w-full text-center text-[8px] text-zinc-500">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Content feed */}
              <div className="min-w-0">
                <div className="flex gap-1.5 text-[10px]">
                  <span className="rounded-full px-2.5 py-1 font-semibold text-white bg-(--accent)">All</span>
                  <span className="rounded-full border border-zinc-200 px-2.5 py-1 text-zinc-600">Members Only</span>
                  <span className="rounded-full border border-zinc-200 px-2.5 py-1 text-zinc-600">Public</span>
                </div>

                <p className="mt-3 text-[10px] text-zinc-500">Recent</p>
                <p className="mt-1 text-[10px] font-medium text-zinc-400">📌 Pinned · 1h ago</p>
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
                  <span className="font-medium text-(--accent)">see more</span>
                </p>

                <p className="mt-3 text-[10px] text-zinc-400">5h ago</p>
                <div className="mt-1.5 grid grid-cols-2 gap-1">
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
                <div className="rounded-lg p-2.5 text-white bg-(--accent)">
                  <p className="text-[9px] font-semibold tracking-wide text-white/80 uppercase">Upcoming Event</p>
                  <p className="mt-1 text-xs leading-snug font-semibold">Live Q&amp;A: Building a Slow Morning Routine</p>
                  <button type="button" className="mt-2 cursor-default rounded bg-white px-2 py-1 text-[10px] font-semibold text-(--accent)">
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
                  <button type="button" className="mt-1.5 w-full cursor-default rounded py-1 text-[10px] font-semibold text-white bg-(--accent)">
                    Subscribe
                  </button>
                </div>
                <div className="rounded-lg border border-zinc-200 p-2.5">
                  <p className="text-xs font-semibold text-zinc-900">Inner Circle</p>
                  <p className="text-[10px] text-zinc-500">₹599/mo</p>
                  <p className="mt-0.5 text-[10px] text-zinc-400">Everything + 1:1 access</p>
                  <button type="button" className="mt-1.5 w-full cursor-default rounded py-1 text-[10px] font-semibold text-white bg-(--accent)">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-start gap-3">
            <button
              type="button"
              onClick={finish}
              className="cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold text-white bg-(--accent)"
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
        <div className="grid content-start gap-4">
          <div className="rounded-xl border border-zinc-200 p-4">
            <h3 className="font-semibold text-zinc-900">Make it yours</h3>
            <p className="mt-1 text-xs text-zinc-500">Pick a look for your site. You can change this anytime.</p>

            <p className="mt-4 text-xs font-semibold text-zinc-700">Color</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {colors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.label}
                  aria-pressed={c.id === color.id}
                  onClick={() => setColor(c)}
                  className="grid cursor-pointer justify-items-center gap-2 text-[11px] text-zinc-500"
                >
                  <span className={c.accent + " size-7 rounded-full bg-(--accent) ring-2 ring-offset-2 " + (c.id === color.id ? "ring-(--accent)" : "ring-transparent")} />
                  {c.label}
                </button>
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
                  className={`${fontClasses[f]} cursor-pointer rounded-lg px-3 py-2 text-left text-sm ${f === font ? "border border-zinc-900" : "border border-transparent bg-zinc-100"}`}
                >
                  Aa  {f}
                </button>
              ))}
            </div>
          </div>
          <ul className="grid gap-2 rounded-xl border border-zinc-200 p-4 text-xs text-zinc-600">
            <li className="flex items-center gap-2"><ImageIcon aria-hidden="true" size={16} className="shrink-0 text-zinc-500" />Post exclusive content for your subscribers</li>
            <li className="flex items-center gap-2"><CreditCard aria-hidden="true" size={16} className="shrink-0 text-zinc-500" />Sell memberships &amp; one-off unlocks</li>
            <li className="flex items-center gap-2"><Link2 aria-hidden="true" size={16} className="shrink-0 text-zinc-500" />Replace every other bio link with this one</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
