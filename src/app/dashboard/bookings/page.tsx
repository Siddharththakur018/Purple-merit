"use client";

import {
  action,
  largeButton,
  panel,
  solid,
  workspace,
} from "@/components/dashboard/styles";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  money,
  time,
  interval,
  callDay,
  getAvailability,
  isHoursStepDone,
  getRequests,
  saveRequests,
  type CallRequest,
} from "@/lib/bookings";
import RequestPanel from "@/components/dashboard/RequestPanel";
import DeclineModal from "@/components/dashboard/DeclineModal";
import {
  CalendarDays,
  Radio,
  Check,
  Bell,
  Wallet,
  TrendingUp,
  Video,
  Phone,
  Clock,
  ChevronRight,
  Ellipsis,
  Sparkles,
} from "lucide-react";
import Modal from "@/components/dashboard/Modal";
import Toast from "@/components/dashboard/Toast";

function FirstTimeIntro() {
  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="text-2xl font-bold text-zinc-900">Bookings</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Get booked for 1:1 calls by fans and brands.
      </p>

      <div className="relative mt-6 overflow-hidden rounded-2xl bg-zinc-900 p-10 text-white">
        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
            Bookings · 1:1 Calls
          </p>
          <h2 className="mt-3 text-3xl leading-tight font-bold">
            Get paid for your time, and let brands come to you
          </h2>
          <p className="mt-4 text-sm text-zinc-300">
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>
          <Link
            href="/dashboard/bookings/availability"
            className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
          >
            Set up bookings
            <span aria-hidden="true">↗</span>
          </Link>
          <p className="mt-3 text-xs text-zinc-500">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 sm:block">
          <div
            aria-hidden="true"
            className="absolute top-1/2 right-10 size-72 -translate-y-1/2 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute top-1/2 right-10 size-48 -translate-y-1/2 rounded-full border border-white/10"
          />
          <div className="absolute top-1/2 right-6 w-64 -translate-y-1/2 rounded-xl bg-white p-4 text-zinc-900 shadow-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full bg-zinc-200 text-xs font-semibold">
                  P
                </span>
                <div>
                  <p className="text-sm font-semibold">Priya Sharma</p>
                  <p className="text-xs text-zinc-500">
                    Video · 30 min · Thu 4:00 PM
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold">₹1,500</span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className="flex-1 cursor-default rounded-lg border border-zinc-200 py-1.5 text-xs font-semibold"
              >
                Decline
              </button>
              <button
                type="button"
                className="flex-1 cursor-default rounded-lg bg-zinc-900 py-1.5 text-xs font-semibold text-white"
              >
                Accept
              </button>
            </div>
          </div>
          <div className="absolute top-[72%] right-16 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-lg">
            📣 Nike wants a collab call
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-zinc-200">
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3">
          <p className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">
            Get started · 2 steps · 1 optional
          </p>
          <p className="text-xs font-medium text-zinc-500">0 of 2 done</p>
        </div>
        <div className="grid sm:grid-cols-2">
          <div className="border-b border-zinc-100 p-5 sm:border-r sm:border-b-0">
            <span className="grid size-6 place-items-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">
              1
            </span>
            <p className="mt-3 font-semibold text-zinc-900">
              Set your hours &amp; prices
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Pick when people can book you and what each call costs — all on
              one page.
            </p>
            <Link
              href="/dashboard/bookings/availability"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              Set hours &amp; prices
            </Link>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">
                2
              </span>
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                Optional
              </span>
            </div>
            <p className="mt-3 font-semibold text-zinc-900">
              Let AI take brand calls
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Media({ call }: { call: CallRequest }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {call.medium === "Video" ? <Video size={13} /> : <Phone size={12} />}
      {call.medium} · {call.durationMin} min
    </span>
  );
}
const avatarPhotos: Record<string, string> = {
  "req-priya": "bg-[url('/calls/req-priya.png')]",
  "req-rohan": "bg-[url('/calls/req-rohan.png')]",
  kabir: "bg-[url('/calls/kabir.png')]",
  ananya: "bg-[url('/calls/ananya.png')]",
};

function Avatar({ call, photo }: { call: CallRequest; photo: boolean }) {
  const image = photo && avatarPhotos[call.id];
  return (
    <b
      className={
        "grid size-6 shrink-0 place-items-center rounded-full bg-(--soft) bg-cover text-[#353343] " +
        (image || "")
      }
    >
      {!image && call.from[0]}
    </b>
  );
}
function ConfiguredBookings({ contact }: { contact: string }) {
  const [requests, setRequests] = useState(() => getRequests(contact));
  const [now, tick] = useState(() => Date.now());
  const [undo, remember] = useState<CallRequest | null>(null);
  const [menu, options] = useState("");
  useEffect(() => {
    if (!menu) return;
    function outside(e: MouseEvent) {
      if (!(e.target as Element).closest("[data-call-options]")) options("");
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") options("");
    }
    document.addEventListener("click", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
  const [info, show] = useState("");
  const [detail, view] = useState<CallRequest | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [declineTarget, setDeclineTarget] = useState<CallRequest | null>(null);
  const [confirmingCancelAll, setConfirmingCancelAll] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
      remember(null);
    }, 6500);
    return () => clearTimeout(timer);
  }, [toast]);

  function update(next: CallRequest[]) {
    remember(null);
    setRequests(next);
    saveRequests(contact, next);
  }

  function accept(id: string) {
    const target = requests.find((r) => r.id === id);
    update(
      requests.map((r) => (r.id === id ? { ...r, status: "accepted" } : r)),
    );
    setOpenId(null);
    if (target) setToast(`Call with ${target.from} confirmed.`);
  }

  function decline(reason: string, note: string, send: boolean) {
    if (!declineTarget) return;
    const name = declineTarget.from;
    update(
      requests.map((r) =>
        r.id === declineTarget.id
          ? {
              ...r,
              status: "declined",
              declineReason: reason,
              declineNote: note,
              sendBookingLink: send,
            }
          : r,
      ),
    );
    setDeclineTarget(null);
    setOpenId(null);
    remember(declineTarget);
    setToast(
      "Request declined · " +
        name.split(" ")[0] +
        " is refunded " +
        money(declineTarget),
    );
  }

  function cancelAll() {
    update(
      requests.map((r) =>
        r.status === "accepted" && Date.parse(r.scheduledAt) > now
          ? { ...r, status: "cancelled" }
          : r,
      ),
    );
    setConfirmingCancelAll(false);
    setToast("Upcoming calls cancelled — refunds issued.");
  }

  const pending = requests.filter((r) => r.status === "pending");

  const accepted = requests
    .filter((r) => r.status === "accepted")
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const upcoming = accepted.filter(
    (r) => Date.parse(r.scheduledAt) + r.durationMin * 60000 > now,
  );
  const past = accepted.filter((r) => !upcoming.includes(r));
  const next = upcoming[0];
  const minutes = next
    ? Math.ceil((Date.parse(next.scheduledAt) - now) / 60000)
    : Infinity;
  const canJoin = minutes <= 10;
  const live = minutes <= 0;
  const photos = !canJoin && !undo;
  const sameDay =
    next &&
    new Date(next.scheduledAt).toDateString() === new Date(now).toDateString();
  const countdown = !next
    ? ""
    : minutes <= 0
      ? minutes === 0
        ? "Just started"
        : "Started " + -minutes + " min ago"
      : minutes <= 60
        ? "in " + minutes + " min"
        : sameDay
          ? "in " + Math.floor(minutes / 60) + "h " + (minutes % 60) + "m"
          : callDay(next);
  const openRequest = requests.find((r) => r.id === openId);
  const join = () => {
    if (!live) return show("Call lobby");
    remember(null);
    setToast("Joining call…");
  };
  return (
    <div className={workspace + " pt-8!"}>
      <header>
        <div>
          <h1>Bookings</h1>
          <p>
            Manage 1:1 call requests from fans and brands, and your upcoming
            calls.
          </p>
        </div>
        <Link
          className={action + largeButton + " ml-auto"}
          href="/dashboard/bookings/availability?tabs=1"
        >
          <CalendarDays size={15} />
          Manage availability &amp; Pricing
        </Link>
      </header>
      <div className="mt-[31px] mr-[7px] mb-8 grid grid-cols-2 gap-2.5 border-b border-[#eee] pb-[23px] min-[1161px]:grid-cols-4 min-[1341px]:gap-6 [&>div]:rounded-[7px] [&>div]:border [&>div]:border-[#eee] [&>div]:p-[5px] min-[561px]:[&>div]:h-[134px] min-[561px]:[&>div]:p-2.5 max-[1341px]:[&>div>div]:text-[13px] max-[561px]:[&>div>div]:text-[11px]/[14px]">
        {["live streams", "video calls", "audio calls", "bookings"].map(
          (label) => (
            <div key={label}>
              <div className="flex h-16 gap-1 rounded bg-[#f5f5f5] p-1.5 text-[15px] leading-[22px] text-[#757575]">
                <Radio
                  className="rounded bg-[#e7dfed] p-0.5 text-purple-800"
                  size={19}
                />
                <div>
                  Total {label}
                  <b className="block text-lg text-black">1,000</b>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-1.5 text-base text-[#969696]">
                <TrendingUp size={17} color="#309f32" />
                <strong className="font-medium text-[#309f32]">+12</strong> from
                last week
              </div>
            </div>
          ),
        )}
      </div>
      <div className="grid grid-cols-1 items-start gap-4 min-[1161px]:grid-cols-[minmax(0,1fr)_310px] min-[1341px]:grid-cols-[minmax(0,1fr)_340px] min-[1341px]:gap-6 max-[1161px]:[&>aside]:row-start-1">
        <section className="min-w-0">
          <div className="flex items-center">
            <button
              className="ml-auto flex items-center gap-1.5 font-medium"
              onClick={() => show("Past calls")}
            >
              Past calls <ChevronRight size={13} />
            </button>
          </div>
          <div className="mt-6 mb-3 flex flex-wrap items-center gap-2 text-[11px] font-[650] tracking-[0.05em] text-(--muted) uppercase [&_b]:grid [&_b]:w-[22px] [&_b]:place-items-center [&_b]:rounded-full [&_b]:bg-(--soft) [&_b]:text-(--ink)">
            Needs your response <b>{pending.length}</b>
            <span className="ml-auto text-xs font-normal tracking-normal text-(--light) normal-case">
              Unanswered requests expire after 48h, or 2h before the call
            </span>
          </div>
          {pending.map((r, i) => (
            <article
              className={
                panel +
                " mb-3 " +
                (!declineTarget && openId === r.id ? "ring-2 ring-inset" : "")
              }
              key={r.id}
            >
              <div className="flex flex-wrap justify-between gap-2">
                <div className="flex gap-2">
                  <Avatar call={r} photo={photos} />
                  <div>
                    <div className="flex flex-wrap items-center gap-x-[18px] text-[11px] font-medium">
                      <strong className="text-[15px] leading-[22px]">
                        {r.from}
                      </strong>
                      <Media call={r} />
                    </div>
                    <p className="mt-1 text-xs">
                      {r.id === "req-priya"
                        ? "@priya.wellness · First-time booking"
                        : r.id === "req-rohan"
                          ? "@rohan.lifts · Booked 2 calls before"
                          : r.kind}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <b className="block text-[15px] leading-5">{money(r)}</b>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#fff4e6] px-2.5 py-0.5 text-[11px] font-medium text-[#b56200]">
                    <Clock size={10} />
                    Respond in {i === 0 && r.id !== "req-rohan" ? 22 : 40}h
                  </span>
                </div>
              </div>
              <div className="my-3.5 flex items-center gap-1.5 font-medium text-[#353343]">
                <CalendarDays size={13} />
                {callDay(r)} · {interval(r)}
              </div>
              {r.id === "req-priya" && !canJoin && (
                <div className="-mt-1 mb-3.5 flex w-fit items-center gap-1.5 rounded-md bg-(--soft) px-2 py-0.5 text-[11px] font-medium">
                  <Clock size={11} />1 other request for this time · the first
                  one you accept gets the slot
                </div>
              )}
              {undo && r.message && (
                <p className="mb-4">
                  “{r.message.split("! ")[0]}
                  {r.message.includes("! ") ? "!" : ""}”
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  className="mr-auto flex items-center gap-1.5 font-medium"
                  onClick={() => setOpenId(r.id)}
                >
                  View details <ChevronRight size={13} />
                </button>
                <button className={action} onClick={() => setDeclineTarget(r)}>
                  Decline
                </button>
                <button className={solid} onClick={() => accept(r.id)}>
                  {undo && <Check size={14} />}Accept
                </button>
              </div>
            </article>
          ))}
          <div className="mt-6 mb-3 flex flex-wrap items-center gap-2 text-[11px] font-[650] tracking-[0.05em] text-(--muted) uppercase [&_b]:grid [&_b]:w-[22px] [&_b]:place-items-center [&_b]:rounded-full [&_b]:bg-(--soft) [&_b]:text-(--ink)">
            Upcoming <b>{upcoming.length}</b>
          </div>
          <div className="rounded-[14px] border border-(--line)">
            {upcoming.map((r, i) => {
              const date = new Date(r.scheduledAt);
              const today =
                date.toDateString() === new Date(now).toDateString();
              const ready = i === 0 && canJoin;
              return (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center gap-2 p-3 not-first:border-t not-first:border-(--line) min-[561px]:px-5 min-[561px]:py-4 min-[1341px]:gap-4"
                >
                  <div
                    className={
                      "grid h-[54px] w-14 place-content-center rounded-[10px] text-center text-[10px] font-bold uppercase " +
                      (ready || today ? "bg-(--ink) text-white" : "bg-(--soft)")
                    }
                  >
                    <span className="opacity-65">
                      {today
                        ? "Today"
                        : date.toLocaleDateString("en-US", {
                            weekday: "short",
                          })}
                    </span>
                    <span className="text-lg leading-6">{date.getDate()}</span>
                  </div>
                  <div className="flex gap-2">
                    <Avatar call={r} photo={photos} />
                    <div>
                      <b className="text-sm">{r.from}</b>
                      <p className="mt-1 flex items-center gap-2">
                        {r.medium === "Video" ? (
                          <Video size={13} />
                        ) : (
                          <Phone size={12} />
                        )}
                        {interval(r)} · {r.medium} · {r.durationMin} min ·{" "}
                        {money(r)}
                      </p>
                    </div>
                  </div>
                  {ready ? (
                    <>
                      <span
                        className={
                          "ml-auto flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium " +
                          (live
                            ? "bg-[#ffebeb] text-[#cc2525]"
                            : "bg-[#eafaf0] text-[#259959]")
                        }
                      >
                        {live ? (
                          <>
                            <span className="size-1.5 rounded-full bg-[#da4949]" />
                            Live
                          </>
                        ) : (
                          <>
                            <Clock size={11} />
                            Starts {countdown}
                          </>
                        )}
                      </span>
                      <button
                        className={solid + (live ? " bg-[#d94949]!" : "")}
                        onClick={join}
                      >
                        {r.medium === "Video" ? (
                          <Video size={14} />
                        ) : (
                          <Phone size={14} />
                        )}
                        {live ? "Join now" : "Join"}
                      </button>
                    </>
                  ) : i === 0 && today ? (
                    <button
                      onClick={() => view(r)}
                      className="ml-auto flex items-center gap-2 text-xs font-medium"
                    >
                      <Clock size={11} />
                      Starts {countdown}
                    </button>
                  ) : (
                    <button
                      className={action + " ml-auto"}
                      onClick={() => view(r)}
                    >
                      Details
                    </button>
                  )}
                  <div data-call-options className="relative">
                    <button
                      aria-expanded={menu === r.id}
                      aria-label={"Options for " + r.from}
                      className="rounded-lg p-2 aria-expanded:bg-(--soft)"
                      onClick={() => options(menu === r.id ? "" : r.id)}
                    >
                      <Ellipsis size={16} />
                    </button>
                    {menu === r.id && (
                      <div className="absolute right-0 bottom-full z-20 grid w-52 gap-1 rounded-xl border border-(--line) bg-white p-1.5 shadow-lg">
                        <button
                          className="rounded-lg p-2 text-left hover:bg-(--soft)"
                          onClick={() => {
                            options("");
                            view(r);
                          }}
                        >
                          View details
                        </button>
                        {upcoming.some(
                          (c) => Date.parse(c.scheduledAt) > now,
                        ) && (
                          <button
                            className="rounded-lg bg-[#e3494e] p-2.5 text-white"
                            onClick={() => {
                              options("");
                              setConfirmingCancelAll(true);
                            }}
                          >
                            Cancel all upcoming calls
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {!upcoming.length && <p className="p-5">No upcoming calls</p>}
          </div>
        </section>
        <aside>
          {undo && (
            <div className="mb-4 grid grid-cols-2 gap-4 text-xs text-(--muted)">
              <div className={panel}>
                <div className="flex items-center gap-2">
                  <Bell size={14} />
                  Needs your response
                </div>
                <strong className="my-3 block text-2xl text-(--ink)">
                  {String(pending.length).padStart(2, "0")}
                </strong>
                {pending.filter((r) => r.kind === "fan").length} from fans ·{" "}
                {pending.filter((r) => r.kind === "brand").length} from brands
              </div>
              <div className={panel}>
                <div className="flex items-center gap-2">
                  <CalendarDays size={14} />
                  Upcoming this week
                </div>
                <strong className="my-3 block text-2xl text-(--ink)">
                  {String(
                    upcoming.filter(
                      (c) => Date.parse(c.scheduledAt) < now + 7 * 86400000,
                    ).length,
                  ).padStart(2, "0")}
                </strong>
                {next &&
                  "Next: " +
                    (sameDay ? "Today" : callDay(next)) +
                    ", " +
                    time(new Date(next.scheduledAt))}
              </div>
              <div className={panel + " col-span-2"}>
                <div className="flex items-center gap-2">
                  <Wallet size={14} />
                  Earned from calls ·{" "}
                  {new Date(now).toLocaleString("en-US", { month: "short" })}
                </div>
                <strong className="my-3 block text-2xl text-(--ink)">
                  ₹24,300
                </strong>
                +18% vs last month
              </div>
            </div>
          )}
          {next && (
            <div className="rounded-[14px] bg-(--ink) p-5 text-white">
              <div className="flex items-center justify-between text-xs font-medium text-[#c9c8d0]">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] leading-[14px]">
                  {live ? "Live now" : "Next call"}
                </span>
                {countdown}
              </div>
              <div className="my-3.5 flex items-center gap-3">
                <b className="grid size-10 place-items-center rounded-full bg-white/10 text-[15px]">
                  {next.from[0]}
                </b>
                <div>
                  <b className="text-[15px]">{next.from}</b>
                  <div className="mt-1 text-xs text-[#c9c8d0]">
                    {new Date(next.scheduledAt).toDateString() ===
                    new Date(now).toDateString()
                      ? "Today"
                      : callDay(next)}{" "}
                    · {time(new Date(next.scheduledAt))} · {next.medium} ·{" "}
                    {next.durationMin} min
                  </div>
                </div>
              </div>
              <button
                className="h-[33px] w-full rounded-[10px] bg-white font-bold text-(--ink) disabled:bg-white/10 disabled:text-[#c9c8d0] data-[live=true]:bg-[#d94949] data-[live=true]:text-white"
                data-live={live}
                disabled={!canJoin}
                onClick={join}
              >
                {live
                  ? "Join now"
                  : canJoin
                    ? "Join call"
                    : "Opens at " +
                      time(new Date(Date.parse(next.scheduledAt) - 600000))}
              </button>
              <div className="mt-3.5 text-[11px] leading-[14px] text-(--light)">
                {live
                  ? next.from.split(" ")[0] + " is waiting for you."
                  : canJoin
                    ? "Check your camera and mic in the lobby before " +
                      next.from.split(" ")[0] +
                      " joins."
                    : "You can join 10 minutes before the call."}
              </div>
            </div>
          )}
          <button
            className="mt-4 flex w-full items-center gap-3 rounded-xl border border-(--line) px-4 py-3 text-left font-medium"
            onClick={() => show("AI agent")}
          >
            <Sparkles size={16} />
            Your AI agent spoke with 2 brands — Zomato and Lenskart
            <span className="ml-auto flex shrink-0 items-center gap-1 font-bold">
              View all
              <ChevronRight size={13} />
            </span>
          </button>
        </aside>
      </div>
      {info && (
        <Modal label={info} close={() => show("")}>
          <h2>{info}</h2>
          <p className="my-5">
            {info === "Call lobby"
              ? "Demo lobby · " +
                next?.from +
                " · Live calls are not connected."
              : info === "Past calls"
                ? past.map((r) => r.from + " · " + callDay(r)).join(", ") ||
                  "No past calls"
                : "Zomato · Lenskart"}
          </p>
          <button className={action + largeButton} onClick={() => show("")}>
            Close
          </button>
        </Modal>
      )}
      {detail && (
        <Modal label={detail.from} close={() => view(null)}>
          <h2>{detail.from}</h2>
          <p className="my-4">
            {callDay(detail)} · {interval(detail)} · {money(detail)}
          </p>
          <div className="flex flex-wrap gap-2">
            <button className={action + largeButton} onClick={() => view(null)}>
              Close
            </button>
            <button
              className={action + largeButton}
              onClick={() => {
                update(
                  requests.map((r) =>
                    r.id === detail.id ? { ...r, status: "cancelled" } : r,
                  ),
                );
                view(null);
              }}
            >
              Cancel call
            </button>
            <button
              onClick={() => {
                view(null);
                setConfirmingCancelAll(true);
              }}
            >
              Cancel all calls
            </button>
          </div>
        </Modal>
      )}
      {openRequest && !declineTarget && (
        <RequestPanel
          request={openRequest}
          onClose={() => setOpenId(null)}
          onAccept={() => accept(openRequest.id)}
          onDecline={() => setDeclineTarget(openRequest)}
        />
      )}

      {declineTarget && (
        <DeclineModal
          request={declineTarget}
          days={getAvailability(contact).rules.bookAheadDays}
          onCancel={() => setDeclineTarget(null)}
          onConfirm={decline}
        />
      )}

      {confirmingCancelAll && (
        <Modal
          label="Cancel upcoming calls"
          close={() => setConfirmingCancelAll(false)}
        >
          <h2>Cancel all upcoming calls?</h2>
          <p className="my-4">
            Everyone with a future call will be refunded in full. Calls already
            in progress won’t change.
          </p>
          <div className="flex flex-wrap justify-end gap-3">
            <button
              className={action + largeButton}
              onClick={() => setConfirmingCancelAll(false)}
            >
              Keep calls
            </button>
            <button
              className={solid + largeButton + " bg-[#d94949]!"}
              onClick={cancelAll}
            >
              Cancel all calls
            </button>
          </div>
        </Modal>
      )}
      {toast && undo ? (
        <div
          role="status"
          className="fixed bottom-8 left-1/2 z-50 flex w-max max-w-[94vw] -translate-x-1/2 items-center gap-3 rounded-xl bg-[#199f5a] px-4 py-3 font-medium text-white shadow-xl"
        >
          <Check size={15} />
          {toast}
          <button
            className="font-bold underline"
            onClick={() => {
              update(requests.map((r) => (r.id === undo.id ? undo : r)));
              setToast(null);
            }}
          >
            Undo
          </button>
        </div>
      ) : (
        toast && <Toast message={toast} />
      )}
    </div>
  );
}

export default function BookingsPage() {
  const { user } = useAuth();
  const contact = user ? ("email" in user ? user.email : user.phone) : null;
  if (!contact) return null;
  return isHoursStepDone(contact) ? (
    <ConfiguredBookings key={contact} contact={contact} />
  ) : (
    <FirstTimeIntro />
  );
}
