import { action, largeButton, solid } from "@/components/dashboard/styles";
import { useState } from "react";
import { X, Wallet } from "lucide-react";
import { type CallRequest, callDay, time, money } from "@/lib/bookings";
import Modal from "./Modal";
const reasons = [
  "I’m not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
];
export default function DeclineModal({
  request: r,
  days,
  onCancel,
  onConfirm,
}: {
  request: CallRequest;
  days: number;
  onCancel: () => void;
  onConfirm: (reason: string, note: string, send: boolean) => void;
}) {
  const [reason, choose] = useState(reasons[0]),
    [note, write] = useState(""),
    [send, toggle] = useState(true);
  const name = r.from.split(" ")[0];
  return (
    <Modal variant="decline" label="Decline request" close={onCancel}>
      <div className="grid gap-[18px]">
        <div className="flex items-center justify-between">
          <div>
            <h2>Decline {name}’s request?</h2>
            <p className="mt-1">
              {callDay(r)} · {time(new Date(r.scheduledAt))} · {r.medium} ·{" "}
              {r.durationMin} min · {money(r)}
            </p>
          </div>
          <button aria-label="Close" onClick={onCancel}>
            <X size={17} />
          </button>
        </div>
        <fieldset>
          <legend className="mb-2 font-bold">Reason</legend>
          <div className="flex flex-wrap gap-2">
            {reasons.map((value) => (
              <button
                key={value}
                aria-pressed={value === reason}
                className="rounded-full border border-(--line) px-[11px] py-1.5 font-medium aria-pressed:border-(--ink) aria-pressed:bg-(--ink) aria-pressed:text-white"
                onClick={() => choose(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          <b>Message for {name}</b>{" "}
          <span className="text-(--light)">(optional)</span>
          <p className="my-1.5 text-xs">
            {name} will see this. A short note on why helps.
          </p>
          <div className="rounded-[10px] border border-(--line) px-3.5 py-2.5 focus-within:border-(--ink) focus-within:ring-1">
            <textarea
              autoFocus
              maxLength={300}
              className="block h-12 w-full resize-none text-sm leading-[21px] outline-none"
              value={note}
              onChange={(e) => write(e.target.value)}
              placeholder={
                "e.g. “So sorry " +
                name +
                ", I’m travelling that day — would love to chat another time!”"
              }
            />
            <div className="text-right text-[11px] text-(--light)">
              {note.length} / 300
            </div>
          </div>
        </label>
        <label className="flex gap-2.5 text-sm font-medium">
          <input
            className="size-[18px] shrink-0 accent-(--ink)"
            type="checkbox"
            checked={send}
            onChange={(e) => toggle(e.target.checked)}
          />
          <span>
            Send my booking link so {name} can pick another time
            <span className="block text-xs font-normal text-(--muted)">
              They’ll see your open times for the next {days} days.
            </span>
          </span>
        </label>
        <div className="flex items-center gap-2 rounded-[10px] bg-(--soft) px-3 py-2.5 text-xs">
          <Wallet size={14} />
          {name} gets {r.id === "req-priya" ? "her" : "their"} {money(r)} back
          automatically. The slot opens up for others.
        </div>
        <div className="flex justify-end gap-2.5">
          <button className={action + largeButton} onClick={onCancel}>
            Cancel
          </button>
          <button
            className={solid + largeButton + " bg-[#d94949]!"}
            onClick={() => onConfirm(reason, note, send)}
          >
            Decline request
          </button>
        </div>
      </div>
    </Modal>
  );
}
