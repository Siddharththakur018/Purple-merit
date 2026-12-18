"use client";
import {
  action,
  largeButton,
  solid,
  workspace,
} from "@/components/dashboard/styles";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Video, Phone, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  type CallRequest,
  getRequests,
  interval,
  isHoursStepDone,
} from "@/lib/bookings";
import BrandNotification from "./BrandNotification";
import Modal from "./Modal";
import Toast from "./Toast";

type Reminder = { call: CallRequest; key: string; minutes: number };
export default function CallNotification() {
  const path = usePathname();
  return (
    <CallReminder
      home={path === "/dashboard"}
      showLive={path === "/dashboard" || path === "/dashboard/bookings"}
    />
  );
}

function CallReminder({
  home,
  showLive,
}: {
  home: boolean;
  showLive: boolean;
}) {
  const { user } = useAuth();
  const contact = user ? ("email" in user ? user.email : user.phone) : null;
  const [notice, set] = useState<Reminder | null>(null);
  const [hiddenKey, hide] = useState<string>();
  const noticeKey = notice?.key;
  useEffect(() => {
    if (!noticeKey) return;
    const timer = setTimeout(() => hide(noticeKey), 8000);
    return () => clearTimeout(timer);
  }, [noticeKey]);
  const [joining, setJoining] = useState(false);
  useEffect(() => {
    if (!joining) return;
    const timer = setTimeout(() => setJoining(false), 2500);
    return () => clearTimeout(timer);
  }, [joining]);
  const [details, open] = useState<CallRequest | null>(null);
  useEffect(() => {
    if (!contact) return;
    function check() {
      if (!contact) return;
      const now = Date.now();
      const calls = getRequests(contact)
        .filter((r) => r.status === "accepted")
        .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
      for (const call of calls) {
        const delta = Date.parse(call.scheduledAt) - now;
        if (delta > 600000 || delta <= -call.durationMin * 60000) continue;
        if (delta <= 0 && (!showLive || !isHoursStepDone(contact))) continue;
        const key =
          call.id + ":" + call.scheduledAt + (delta <= 0 ? ":live" : ":soon");
        if (sessionStorage.getItem(contact + key)) continue;
        if (delta > 0) {
          const reminder = localStorage.getItem(contact + key);
          if (reminder === "shown") {
            // Keep an already visible alert, but never replay it after a reload.
            set((old) => (old?.key === key ? old : null));
            return;
          }
          if (Number(reminder) > now) continue;
          localStorage.setItem(contact + key, "shown");
        }
        const minutes = Math.ceil(delta / 60000);
        set((old) =>
          old?.key === key && old.minutes === minutes
            ? old
            : { call, key, minutes },
        );
        return;
      }
      set(null);
    }
    const start = setTimeout(check, 0);
    const timer = setInterval(check, 1000);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [contact, showLive]);
  if (joining) return <Toast message="Joining call…" />;
  if (details)
    return (
      <div className={workspace + " fixed"}>
        <Modal label="Call lobby" close={() => open(null)}>
          <h2>Call lobby</h2>
          <p className="my-5">
            {details.from} · {interval(details)} · {details.medium} ·{" "}
            {details.durationMin} min
          </p>
          <button className={action + largeButton} onClick={() => open(null)}>
            Close
          </button>
        </Modal>
      </div>
    );
  if (
    !contact ||
    !notice ||
    hiddenKey === notice.key ||
    (!showLive && notice.minutes <= 0)
  )
    return <BrandNotification />;
  const { call, key, minutes } = notice;
  const live = minutes <= 0,
    name = call.from.split(" ")[0];
  function dismiss() {
    sessionStorage.setItem(contact + key, "dismissed");
    set(null);
  }
  return (
    <aside
      role="status"
      className={
        "fixed right-6 z-40 w-[360px] max-w-[calc(100vw-48px)] rounded-2xl border border-(--line) bg-white p-4 text-[13px] shadow-[0_12px_28px_#0003] " +
        (home
          ? "top-20 md:top-6"
          : "top-60 min-[768px]:top-40 min-[1200px]:top-20")
      }
    >
      <div className="flex items-start gap-3">
        <b className="grid size-10 shrink-0 place-items-center rounded-full bg-(--soft) text-[15px]">
          {call.from[0]}
        </b>
        <div className="flex-1">
          <b
            className={
              "block text-[11px] leading-[15px] tracking-wide " +
              (live ? "text-[#ca2626]" : "text-(--muted)")
            }
          >
            {live ? "• Live now" : `STARTS IN ${minutes} MIN`}
          </b>
          <strong className="my-0.5 block text-[15px] leading-5">
            {live
              ? name + " is waiting — your call has started"
              : `Your call with ${name} is coming up`}
          </strong>
          <div className="text-xs text-(--muted)">
            {call.from} · {call.medium} · {call.durationMin} min
          </div>
        </div>
        <button aria-label="Close notification" onClick={dismiss}>
          <X size={15} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 max-[375px]:grid-cols-1">
        <button
          className={action + " px-1!"}
          onClick={() => {
            if (live) return dismiss();
            localStorage.setItem(contact + key, String(Date.now() + 300000));
            set(null);
          }}
        >
          {live ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button
          className={solid + (live ? " bg-[#d94949]!" : "")}
          onClick={() => {
            dismiss();
            if (live) setJoining(true);
            else open(call);
          }}
        >
          {call.medium === "Video" ? <Video size={14} /> : <Phone size={14} />}
          {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </aside>
  );
}
