import { action, largeButton, solid } from "@/components/dashboard/styles";
import { type CallRequest, callDay, interval, money } from "@/lib/bookings";
import { CalendarDays, Phone, Video, Wallet, X, Clock } from "lucide-react";
import Modal from "./Modal";

export default function RequestPanel({
  request: r,
  onAccept,
  onDecline,
  onClose,
}: {
  request: CallRequest;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
}) {
  const name = r.from.split(" ")[0],
    priya = r.id === "req-priya",
    rohan = r.id === "req-rohan";
  const zone = new Intl.DateTimeFormat("en-IN", { timeZoneName: "short" })
    .formatToParts(new Date(r.scheduledAt))
    .find((p) => p.type === "timeZoneName")?.value;
  return (
    <Modal variant="request" label={r.from} close={onClose}>
      <div className="flex h-full flex-col gap-5">
        <div className="flex gap-3.5 border-b border-(--line) pb-5">
          <b className="grid size-[52px] shrink-0 place-items-center rounded-full bg-(--soft) text-xl">
            {r.from[0]}
          </b>
          <div className="flex-1">
            <h2>{r.from}</h2>
            <p className="mt-1">
              {priya
                ? "@priya.wellness · Fan since Aug 2026"
                : rohan
                  ? "@rohan.lifts · Returning fan"
                  : r.kind}
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-medium">
              <span className="rounded-full bg-(--soft) px-2.5 py-0.5">
                {rohan ? "Booked 2 calls before" : "First-time booking"}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-[#fff4e6] px-2.5 py-0.5 text-[#b56200]">
                <Clock size={10} />
                Respond in {rohan ? 40 : 22}h
              </span>
            </div>
          </div>
          <button className="self-start" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="grid gap-3.5">
          {(
            [
              [
                r.medium === "Video" ? Video : Phone,
                "Call",
                r.medium + " call · " + r.durationMin + " min",
                "",
              ],
              [
                CalendarDays,
                "When",
                callDay(r) + " · " + interval(r) + " " + zone,
                priya
                  ? "1 other request for this time — the first one you accept gets the slot"
                  : "",
              ],
              [
                Wallet,
                "Payment",
                money(r) + " paid",
                "Held safely until you accept. Refunded to " +
                  name +
                  " automatically if you decline.",
              ],
            ] as const
          ).map(([Icon, label, value, hint]) => (
            <div key={label} className="flex gap-3">
              <Icon size={32} className="rounded-lg bg-(--soft) p-2" />
              <div>
                <p className="text-xs">{label}</p>
                <b className="mt-0.5 block text-sm">{value}</b>
                {hint && (
                  <div className="mt-1 text-xs leading-[17px] text-(--light)">
                    {hint}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        {r.message && (
          <div className="rounded-xl bg-(--soft) p-4 text-sm leading-[21px] text-[#353343]">
            <p className="mb-2 text-xs font-bold">Message from {name}</p>“
            {r.message}”
          </div>
        )}
        <div className="mt-auto flex justify-end gap-2.5 border-t border-(--line) pt-4">
          <button
            className={
              action + largeButton + " text-[#db4949] border-[#db4949]!"
            }
            onClick={onDecline}
          >
            Decline
          </button>
          <button className={solid + largeButton} onClick={onAccept}>
            Accept
          </button>
        </div>
      </div>
    </Modal>
  );
}
