"use client";
import {
  action,
  largeButton,
  panel,
  picker,
  solid,
  workspace,
} from "@/components/dashboard/styles";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Globe,
  ChevronDown,
  CalendarDays,
  CircleDollarSign,
  X,
  Check,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getProfile } from "@/lib/demo-accounts";
import {
  getAvailability,
  getRequests,
  saveAvailability,
  markHoursStepDone,
  formatUnavailableRange,
} from "@/lib/bookings";
import Weekly, { type Edit } from "@/components/dashboard/Weekly";
import Modal from "@/components/dashboard/Modal";
import UnavailableDaysModal from "@/components/dashboard/UnavailableDaysModal";

const rules = [
  ["breakMinutes", "Break between calls", [0, 5, 10, 15, 30], "min"],
  ["noticeHours", "Notice before a booking", [1, 2, 6, 12, 24, 48], "hours"],
  ["bookAheadDays", "Book up to", [7, 14, 30, 60, 90], "days ahead"],
] as const;
function Picker({
  label,
  value,
  options,
  change,
  zone = false,
}: {
  label: string;
  value: string;
  options: string[];
  change: (v: string) => void;
  zone?: boolean;
}) {
  return (
    <span
      className={
        picker +
        (zone
          ? ""
          : " h-[31px]! gap-1.5! border-0! bg-(--soft) px-2.5! text-(--ink)!")
      }
    >
      {zone && <Globe size={14} />}
      {value}
      <ChevronDown size={13} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </span>
  );
}

export default function AvailabilityPage() {
  const { user } = useAuth();
  if (!user) return null;
  const contact = "email" in user ? user.email : user.phone;
  return <Editor key={contact} contact={contact} />;
}

function Editor({ contact }: { contact: string }) {
  const router = useRouter();
  const tabbed = useSearchParams().has("tabs");
  const [saved, setSaved] = useState(() => getAvailability(contact));
  const [settings, set] = useState(saved);
  const [saving, busy] = useState(false);
  const [editing, edit] = useState<Edit | null>(null);
  const [calendar, show] = useState(false);
  const [leave, ask] = useState("");
  const [pricing, price] = useState(false);
  const [toast, notify] = useState("");
  const [copied, copy] = useState(false);
  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);
  const link = "creator.link/" + (getProfile(contact)?.username || "you");
  const switching = leave === "pricing";
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => notify(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    function intercept(e: MouseEvent) {
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (
        !a ||
        a.target ||
        e.metaKey ||
        e.ctrlKey ||
        a.origin !== location.origin
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      if (!saving) ask(a.pathname);
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", intercept, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", intercept, true);
    };
  }, [dirty, saving]);
  function go(to: string) {
    ask("");
    edit(null);
    if (to === "pricing") price(true);
    else router.push(to);
  }
  function navigate(to: string) {
    if (!saving) {
      if (dirty) ask(to);
      else go(to);
    }
  }
  async function save() {
    busy(true);
    edit(null);
    ask("");
    await new Promise((resolve) => setTimeout(resolve, 750));
    try {
      saveAvailability(contact, settings);
      markHoursStepDone(contact);
      setSaved(settings);
      notify("Availability saved · Your booked calls stay as they are");
      if (leave) go(leave);
    } catch {
      notify("Could not save. Check browser storage and try again.");
    } finally {
      busy(false);
    }
  }
  return (
    <div className={workspace + " pb-8!"}>
      <button
        className="mb-6 flex items-center gap-2 font-medium text-(--muted)"
        onClick={() => navigate("/dashboard/bookings")}
      >
        <ArrowLeft size={13} />
        Bookings
      </button>
      <header className="mb-6">
        <div>
          <h1>Availability{tabbed ? " & pricing" : ""}</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        {!pricing && (
          <div className="flex flex-wrap items-center gap-3" inert={saving}>
            <Picker
              zone
              label="Time zone"
              value={settings.timezone}
              options={[
                "Asia/Kolkata (IST)",
                "America/New_York (ET)",
                "Europe/London (GMT)",
              ]}
              change={(timezone) => set({ ...settings, timezone })}
            />
            <button
              className={solid + largeButton}
              disabled={!dirty || saving}
              aria-busy={saving}
              onClick={save}
            >
              {saving ? "Saving…" : "Save availability"}
            </button>
          </div>
        )}
      </header>
      {tabbed && (
        <div className="mb-6 inline-flex rounded-xl border border-(--line) p-1 text-sm font-semibold">
          <button
            onClick={() => price(false)}
            className={
              "flex h-9 items-center gap-2 rounded-lg px-[18px] " +
              (!pricing ? "bg-(--ink) text-white" : "")
            }
          >
            <CalendarDays size={14} />
            Availability
          </button>
          <button
            onClick={() => navigate("pricing")}
            className={
              "flex h-9 items-center gap-2 rounded-lg px-[18px] " +
              (pricing ? "bg-(--ink) text-white" : "")
            }
          >
            <CircleDollarSign size={14} />
            Pricing
          </button>
        </div>
      )}
      {pricing ? (
        <section className={panel}>
          <h2>Pricing</h2>
          <p className="mt-4">Video · 30 min · ₹1,500</p>
          <p className="mt-3">Voice · 15 min · ₹800</p>
        </section>
      ) : (
        <div
          className="grid grid-cols-1 items-start gap-4 min-[1161px]:grid-cols-[minmax(0,1fr)_320px] min-[1341px]:grid-cols-[minmax(0,1fr)_360px] min-[1341px]:gap-6"
          inert={saving}
        >
          <Weekly
            week={settings.weekly}
            update={(weekly) => set({ ...settings, weekly })}
            editing={editing}
            edit={edit}
          />
          <div className="grid gap-4 max-[1161px]:grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] [&>section]:grid [&>section]:gap-3.5 [&>section:first-child]:gap-3 [&_p]:text-xs">
            <section className={panel}>
              <h3>Unavailable days</h3>
              <p>
                No one can book you on these days. If your AI agent is on, it
                still takes brand calls.
              </p>
              {[...settings.unavailableDays]
                .sort((a, b) => a.startDate.localeCompare(b.startDate))
                .map((d) => {
                  const [month, ...dates] = formatUnavailableRange(
                    d.startDate,
                    d.endDate,
                  ).split(" ");
                  return (
                    <div
                      key={d.id}
                      className="flex min-h-[55px] items-center gap-3 rounded-[10px] bg-(--soft) px-3 py-2"
                    >
                      <strong className="text-center text-[15px]">
                        <span className="block text-[10px] leading-3 text-(--light)">
                          {month}
                        </span>
                        {dates.join(" ")}
                      </strong>
                      <div className="min-w-0">
                        <b className="block truncate">{d.label}</b>
                        <p>Unavailable all day</p>
                      </div>
                      <button
                        className="ml-auto text-(--light)"
                        aria-label={"Remove " + d.label}
                        onClick={() =>
                          set({
                            ...settings,
                            unavailableDays: settings.unavailableDays.filter(
                              (x) => x.id !== d.id,
                            ),
                          })
                        }
                      >
                        <X size={15} />
                      </button>
                    </div>
                  );
                })}
              <button className={action} onClick={() => show(true)}>
                Add unavailable days
              </button>
            </section>
            <section
              className={
                panel +
                " [&_label]:flex [&_label]:items-center [&_label]:justify-between [&_label]:gap-1 [&_label]:font-medium [&_label]:text-[#353343]"
              }
            >
              <h3>Booking rules</h3>
              <p>Recommended settings — most creators keep these.</p>
              {rules.map(([key, label, options, unit]) => (
                <label key={key}>
                  {label}
                  <Picker
                    label={label}
                    options={options.map((v) => v + " " + unit)}
                    value={settings.rules[key] + " " + unit}
                    change={(v) =>
                      set({
                        ...settings,
                        rules: { ...settings.rules, [key]: parseInt(v) },
                      })
                    }
                  />
                </label>
              ))}
              <button
                className="text-left text-xs font-semibold"
                onClick={() =>
                  set({
                    ...settings,
                    rules: {
                      breakMinutes: 15,
                      noticeHours: 24,
                      bookAheadDays: 30,
                    },
                  })
                }
              >
                Reset to recommended
              </button>
            </section>
            {!tabbed && (
              <section className={panel}>
                <h3>Barter collaborations</h3>
                <p>
                  Whether brands can offer you a product-exchange deal instead
                  of a paid one — based on your Instagram follower count.
                </p>
                <b>●　Available to you — under 10,000 Instagram followers</b>
                <p>
                  AI never takes a barter call, even if your AI agent is on.
                  You’ll handle those yourself.
                </p>
              </section>
            )}
          </div>
        </div>
      )}
      <div className="mt-8 ml-auto flex w-fit max-w-full items-center gap-2.5 rounded-full border border-(--line) bg-white p-2 pl-4 shadow-[0_8px_24px_#0002]">
        <Globe size={15} />
        <div className="min-w-0 truncate font-bold">
          <p className="text-[11px] leading-3 font-medium">Your booking page</p>
          {link}
        </div>
        <button
          className={action + " rounded-full!"}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText("https://" + link);
              copy(true);
              setTimeout(() => copy(false), 1800);
            } catch {
              notify("Could not copy the link.");
            }
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
        <a
          className={solid + " rounded-full!"}
          href={"https://" + link}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ArrowUpRight size={14} />
          Open
        </a>
      </div>
      {calendar && (
        <UnavailableDaysModal
          existing={settings.unavailableDays}
          requests={getRequests(contact)}
          onCancel={() => show(false)}
          onConfirm={(entry) => {
            set({
              ...settings,
              unavailableDays: [...settings.unavailableDays, entry],
            });
            show(false);
          }}
        />
      )}
      {leave && (
        <Modal label="Save changes to availability?" close={() => ask("")}>
          <h2>Save changes to availability?</h2>
          <p className="my-4 text-sm leading-[21px]">
            You changed your{" "}
            {JSON.stringify(saved.weekly) !== JSON.stringify(settings.weekly)
              ? "weekly hours"
              : "availability"}
            .{" "}
            {switching
              ? "Save them before you switch to Pricing, or they’ll be lost."
              : "If you leave now, these changes won’t be saved."}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              className={action + largeButton}
              onClick={() => {
                set(saved);
                go(leave);
              }}
            >
              Discard
            </button>
            <button className={solid + largeButton} onClick={save}>
              {switching ? "Save availability" : "Save and leave"}
            </button>
          </div>
          <button className="mt-4 w-full font-semibold" onClick={() => ask("")}>
            {switching ? "Stay on Availability" : "Keep editing"}
          </button>
        </Modal>
      )}
      {toast && (
        <div
          role="status"
          className={
            "fixed bottom-24 left-1/2 z-30 flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3 font-medium text-white shadow-xl xl:bottom-8 " +
            (toast.startsWith("Could") ? "bg-red-800" : "bg-[#309264]")
          }
        >
          {!toast.startsWith("Could") && <Check size={16} />}
          {toast}
        </div>
      )}
    </div>
  );
}
