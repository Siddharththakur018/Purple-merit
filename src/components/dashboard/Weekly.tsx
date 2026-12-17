import { action, solid } from "@/components/dashboard/styles";
import { useState, useEffect, useRef } from "react";
import { Check, Plus, Shield, X, Trash2 } from "lucide-react";
import {
  dayOrder,
  buildTimeOptions,
  type AvailabilitySettings,
  type TimeRange,
} from "@/lib/bookings";
import TimeField from "./TimeField";

type Week = AvailabilitySettings["weekly"];
const checkbox =
  "grid appearance-none place-items-center rounded-[5px] border-[1.5px] border-[#dad6d1] checked:border-(--ink) checked:bg-(--ink) checked:text-white checked:before:h-[5px] checked:before:w-2.5 checked:before:-translate-y-px checked:before:-rotate-45 checked:before:border-b checked:before:border-l disabled:border-[#dad6d1] disabled:bg-(--soft) disabled:text-[#bbb]";
const times = buildTimeOptions();
function label({ start, end }: TimeRange) {
  return (
    (start.slice(-2) === end.slice(-2) ? start.slice(0, -3) : start) +
    " – " +
    end
  );
}
function conflict(a: TimeRange, b: TimeRange) {
  return (
    times.indexOf(a.start) <= times.indexOf(b.end) &&
    times.indexOf(a.end) >= times.indexOf(b.start)
  );
}
function suggestion(ranges: TimeRange[]) {
  const after = times.indexOf(ranges.at(-1)?.end ?? "") + 2;
  for (const length of [4, 2, 1]) {
    for (let i = 0; i < times.length; i++) {
      const index = (after + i) % times.length;
      const range = { start: times[index], end: times[index + length] };
      if (range.end && !ranges.some((r) => conflict(range, r))) return range;
    }
  }
}
function CopyHours({
  day,
  week,
  close,
  apply,
}: {
  day: string;
  week: Week;
  close: () => void;
  apply: (week: Week) => void;
}) {
  const source = week[day];
  const others = dayOrder.filter((d) => d !== day);
  const same = others.filter(
    (d) =>
      week[d].enabled === source.enabled &&
      (!source.enabled ||
        JSON.stringify(week[d].ranges) === JSON.stringify(source.ranges)),
  );
  const [selected, set] = useState(() =>
    others.filter((d) => dayOrder.indexOf(d) < 5 && !same.includes(d)),
  );
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [close]);
  return (
    <div
      ref={ref}
      className="absolute top-[42px] right-0 z-15 max-h-[88dvh] w-[min(280px,100%)] overflow-auto rounded-xl border border-(--line) bg-white p-3 shadow-[0_10px_24px_#0002] min-[481px]:p-4 min-[901px]:top-[calc(100%+26px)]"
      role="dialog"
      aria-label="Copy hours"
    >
      <strong className="text-sm">Copy {day}’s hours to</strong>
      <p className="mt-2.5 mb-1.5 text-xs">
        {source.enabled ? source.ranges.map(label).join(", ") : "Unavailable"}
      </p>
      {same.length > 0 && (
        <div className="my-2 rounded-lg bg-(--soft) px-2.5 py-2 text-xs">
          {new Intl.ListFormat("en-GB").format(same.map((d) => d.slice(0, 3)))}{" "}
          already {same.length === 1 ? "has" : "have"} these hours — nothing to
          copy there.
        </div>
      )}
      {others.map((d) => (
        <label
          key={d}
          className="flex h-9 items-center gap-2.5 font-medium has-disabled:text-(--light)"
        >
          <input
            className={checkbox + " size-[18px]"}
            type="checkbox"
            checked={same.includes(d) || selected.includes(d)}
            disabled={same.includes(d)}
            onChange={(e) =>
              set(
                e.target.checked
                  ? [...selected, d]
                  : selected.filter((x) => x !== d),
              )
            }
          />
          {d}
          <span className="ml-auto text-[11px] text-(--light)">
            {same.includes(d)
              ? "Same hours"
              : !week[d].enabled
                ? "Turns it on"
                : ""}
          </span>
        </label>
      ))}
      <div className="my-2 text-[11px] text-(--light)">
        Replaces the hours on the days you pick.
      </div>
      <div className="flex justify-end gap-2">
        <button className={action} onClick={close}>
          Cancel
        </button>
        <button
          disabled={!selected.length}
          className={solid}
          onClick={() => {
            const next = { ...week };
            for (const d of selected) next[d] = structuredClone(source);
            apply(next);
            close();
          }}
        >
          Copy to{" "}
          {selected.length === 1 ? selected[0] : selected.length + " days"}
        </button>
      </div>
    </div>
  );
}

export type Edit = { day: string; index: number; original?: TimeRange };
export default function Weekly({
  week,
  update,
  editing,
  edit,
}: {
  week: Week;
  update: (week: Week) => void;
  editing: Edit | null;
  edit: (e: Edit | null) => void;
}) {
  const [copy, setCopy] = useState("");
  return (
    <section
      data-editing={!!(editing || copy)}
      className="min-w-0 rounded-[14px] border border-(--line) p-3 min-[481px]:p-[18px] min-[1341px]:p-6"
    >
      <h2>Weekly hours</h2>
      <p className="mt-1.5 mb-[16px]">
        Set when you’re free. Fans and brands book from these hours — you
        approve every request. Brand calls follow your AI agent’s hours while
        it’s on.
      </p>
      {dayOrder.map((day) => {
        const { enabled, ranges } = week[day];
        function change(next: TimeRange[], on = next.length > 0) {
          update({ ...week, [day]: { enabled: on, ranges: next } });
        }
        const extra = suggestion(ranges);
        return (
          <div
            key={day}
            className="relative grid grid-cols-[1fr_auto] items-center gap-2.5 py-3 min-[901px]:grid-cols-[125px_minmax(0,1fr)_30px] min-[901px]:gap-0 min-[1341px]:grid-cols-[152px_minmax(0,1fr)_30px] [&+div]:border-t [&+div]:border-(--line)"
          >
            <label
              className={
                "flex items-center gap-4 text-sm " +
                (enabled ? "font-bold" : "text-(--light)")
              }
            >
              <input
                className={checkbox + " size-[20px]"}
                type="checkbox"
                checked={enabled}
                onChange={() => {
                  edit(null);
                  change(
                    ranges.length
                      ? ranges
                      : [{ start: "10:00 AM", end: "6:00 PM" }],
                    !enabled,
                  );
                }}
              />
              {day}
            </label>
            <div className="flex flex-wrap items-center gap-2 max-[901px]:col-span-full max-[901px]:row-start-2">
              {!enabled ? (
                <span className="text-(--light)">Unavailable</span>
              ) : (
                <>
                  {ranges.map((r, i) => {
                    if (editing?.day !== day || editing.index !== i)
                      return (
                        <button
                          key={i}
                          className="flex h-[33px] items-center justify-center rounded-lg border border-[#dad6d1] px-[7px] font-medium tracking-normal hover:bg-(--soft) max-[481px]:text-xs min-[1341px]:px-3"
                          onClick={() => edit({ day, index: i, original: r })}
                        >
                          {label(r)}
                        </button>
                      );
                    const other = ranges.filter((_, j) => j !== i);
                    return (
                      <div
                        className="flex flex-wrap items-center gap-1.5 rounded-[10px] bg-(--soft) px-1.5 py-1 [&>button]:flex [&>button]:size-7 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-lg [&>button]:border [&>button]:border-(--line)"
                        key={i}
                      >
                        {(["start", "end"] as const).map((field) => {
                          const used = new Set(
                            times.filter((t) => {
                              const next = { ...r, [field]: t };
                              return (
                                times.indexOf(next.start) >=
                                  times.indexOf(next.end) ||
                                other.some((x) => conflict(x, next))
                              );
                            }),
                          );
                          return (
                            <TimeField
                              key={field}
                              field={field}
                              value={r[field]}
                              usedTimes={used}
                              onSelect={(v) =>
                                change(
                                  ranges.map((x, j) =>
                                    j === i ? { ...x, [field]: v } : x,
                                  ),
                                )
                              }
                            />
                          );
                        })}
                        <button
                          aria-label="Confirm hours"
                          className="bg-(--ink) text-white"
                          onClick={() => {
                            change(
                              [...ranges].sort(
                                (a, b) =>
                                  times.indexOf(a.start) -
                                  times.indexOf(b.start),
                              ),
                            );
                            edit(null);
                          }}
                        >
                          <Check size={16} />
                        </button>
                        <button
                          aria-label="Cancel edit"
                          onClick={() => {
                            change(
                              editing.original
                                ? ranges.map((x, j) =>
                                    j === i ? editing.original! : x,
                                  )
                                : other,
                            );
                            edit(null);
                          }}
                        >
                          <X size={15} />
                        </button>
                        {editing.original && (
                          <button
                            aria-label="Remove hours"
                            onClick={() => {
                              change(other);
                              edit(null);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {editing?.day !== day && extra && (
                    <button
                      className="flex size-[30px] items-center justify-center rounded-lg border border-(--line) hover:bg-(--soft) [&_svg]:stroke-[2.5]!"
                      aria-label={"Add hours " + day}
                      onClick={() => {
                        change([...ranges, extra]);
                        edit({ day, index: ranges.length });
                      }}
                    >
                      <Plus size={14} />
                    </button>
                  )}
                </>
              )}
            </div>
            <button
              aria-label={"Copy " + day}
              className={
                "text-xs max-[901px]:col-start-2 max-[901px]:row-start-1 " +
                (copy === day ? "font-bold" : "text-(--light)")
              }
              onClick={() => {
                edit(null);
                setCopy(day);
              }}
            >
              Copy
            </button>
            {copy === day && (
              <CopyHours
                day={day}
                week={week}
                apply={update}
                close={() => setCopy("")}
              />
            )}
          </div>
        );
      })}
      <div className="mt-[18px] flex gap-2.5 rounded-[10px] bg-(--soft) p-3.5 text-xs leading-[18px] text-[#353343]">
        <Shield size={14} />
        Changes to your hours only apply to new bookings — calls already booked
        won’t change. Every request needs your approval, and unanswered requests
        expire after 48h or 2h before the call.
      </div>
    </section>
  );
}
