"use client";

import { action, largeButton, solid } from "@/components/dashboard/styles";
import Modal from "./Modal";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  TriangleAlert,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  formatUnavailableRange,
  startOfDay,
  toDateKey,
  type CallRequest,
  type UnavailableRange,
} from "@/lib/bookings";

const weekdayLabels = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function sameDay(a: Date, b: Date) {
  return toDateKey(a) === toDateKey(b);
}

function buildMonthGrid(year: number, month: number) {
  const firstOfMonth = new Date(year, month, 1);
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7; // Mon = 0 ... Sun = 6
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array(leadingBlanks).fill(null);
  for (let day = 1; day <= daysInMonth; day++)
    cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function UnavailableDaysModal({
  existing,
  requests,
  onCancel,
  onConfirm,
}: {
  existing: UnavailableRange[];
  requests: CallRequest[];
  onCancel: () => void;
  onConfirm: (range: UnavailableRange) => void;
}) {
  const today = startOfDay(new Date());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [note, setNote] = useState("");

  const cells = buildMonthGrid(viewYear, viewMonth);
  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  function goToMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    if (next < new Date(today.getFullYear(), today.getMonth(), 1)) return;
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function handleClick(date: Date) {
    if (date < today) return;
    if (!rangeStart || rangeEnd) {
      setRangeStart(date);
      setRangeEnd(null);
    } else if (date < rangeStart) {
      setRangeStart(date);
      setRangeEnd(null);
    } else {
      setRangeEnd(date);
    }
  }

  const selectionEnd = rangeEnd ?? rangeStart;
  const conflicts = requests.filter((r) => {
    if (r.status !== "accepted" || !rangeStart || !selectionEnd) return false;
    const day = startOfDay(new Date(r.scheduledAt));
    return day >= rangeStart && day <= selectionEnd;
  });

  const dayCount =
    rangeStart && selectionEnd
      ? Math.round(
          (selectionEnd.getTime() - rangeStart.getTime()) / 86_400_000,
        ) + 1
      : 0;

  function rangeSummary() {
    if (!rangeStart || !selectionEnd) return null;
    const fmt = (d: Date) =>
      d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    const label = sameDay(rangeStart, selectionEnd)
      ? fmt(rangeStart)
      : `${fmt(rangeStart)} – ${fmt(selectionEnd)}`;
    return `${label} · ${dayCount} day${dayCount === 1 ? "" : "s"} unavailable`;
  }

  function confirm() {
    if (!rangeStart) return;
    const endDate = selectionEnd ?? rangeStart;
    onConfirm({
      id: crypto.randomUUID(),
      startDate: toDateKey(rangeStart),
      endDate: toDateKey(endDate),
      label: note.trim() || "Unavailable",
    });
  }

  const overlaps =
    rangeStart &&
    selectionEnd &&
    existing.some(
      (d) =>
        d.startDate <= toDateKey(selectionEnd) &&
        d.endDate >= toDateKey(rangeStart),
    );
  return (
    <Modal variant="calendar" label="Add unavailable days" close={onCancel}>
      <div>
        <div className="flex justify-between">
          <h2>Add unavailable days</h2>
          <button aria-label="Close" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>
        <p className="mt-1.5">
          Pick the days you’re not available. No one can book you on these days.
        </p>
      </div>
      <div className="rounded-xl border border-(--line) p-4">
        <div className="flex items-center justify-between text-sm font-bold">
          <button
            aria-label="Previous month"
            disabled={isCurrentMonth}
            onClick={() => goToMonth(-1)}
          >
            <ChevronLeft size={17} />
          </button>
          {new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
          <button aria-label="Next month" onClick={() => goToMonth(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center">
          {weekdayLabels.map((w) => (
            <span
              key={w}
              className="pb-1 text-[11px] font-medium text-(--light)"
            >
              {w}
            </span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const key = toDateKey(d);
            const blocked = existing.some(
              (e) => key >= e.startDate && key <= e.endDate,
            );
            const first = rangeStart && sameDay(d, rangeStart),
              last = selectionEnd && sameDay(d, selectionEnd);
            const active = !!(
              rangeStart &&
              selectionEnd &&
              d >= rangeStart &&
              d <= selectionEnd
            );
            return (
              <button
                key={key}
                disabled={d < today || blocked}
                aria-pressed={active}
                onClick={() => handleClick(d)}
                className={`h-9 ${first ? "rounded-l-lg" : ""} ${last ? "rounded-r-lg" : ""} ${blocked ? "text-(--light)" : d < today ? "text-zinc-300" : first || last ? "bg-(--ink) font-bold text-white" : active ? "bg-(--line) font-bold" : "hover:bg-(--soft)"}`}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
        {existing.map((e) => (
          <div key={e.id} className="mt-1.5 text-[11px] text-(--light)">
            {formatUnavailableRange(e.startDate, e.endDate).replace(
              /[A-Z]{3}/g,
              (m) => m[0] + m.slice(1).toLowerCase(),
            )}{" "}
            is already unavailable ({e.label})
          </div>
        ))}
      </div>
      {rangeStart && (
        <div className="flex items-center gap-2 rounded-[10px] bg-[#f4f2f0] px-3 py-2.5 font-bold">
          <CalendarDays size={14} />
          {overlaps
            ? "Choose a range without unavailable dates."
            : rangeSummary()}
        </div>
      )}
      <label className="grid gap-1.5 text-xs font-semibold">
        Note for yourself (optional)
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Goa shoot"
          className="h-10 min-w-0 rounded-[10px] border border-(--line) px-3 text-sm font-normal outline-none focus:border-zinc-400"
        />
      </label>
      {!!conflicts.length && (
        <div className="grid gap-2.5 rounded-xl bg-[#fff4e5] p-4 text-[#b56200]">
          <b className="flex items-center gap-2">
            <TriangleAlert size={14} />
            {conflicts.length} booked call
            {conflicts.length === 1 ? " falls" : "s fall"} on these days
          </b>
          {conflicts.map((c) => (
            <div key={c.id} className="text-xs text-(--muted)">
              <b className="mr-2 text-[13px] text-(--ink)">{c.from}</b>
              {new Date(c.scheduledAt).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}{" "}
              ·{" "}
              {new Date(c.scheduledAt).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })}{" "}
              · {c.medium}
            </div>
          ))}
          <span>
            These calls stay booked. If you can’t make one, cancel it from
            Upcoming — they’ll get your booking link to pick another time.
          </span>
        </div>
      )}
      <div className="flex justify-end gap-2.5">
        <button className={action + largeButton} onClick={onCancel}>
          Cancel
        </button>
        <button
          className={solid + largeButton}
          disabled={!rangeStart || !!overlaps}
          onClick={confirm}
        >
          Add unavailable days
        </button>
      </div>
    </Modal>
  );
}
