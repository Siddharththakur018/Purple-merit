"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { buildTimeOptions } from "@/lib/bookings";

const TIME_OPTIONS = buildTimeOptions();

export default function TimeField({
  field,
  value,
  usedTimes,
  onSelect,
}: {
  field: string;
  value: string;
  usedTimes: Set<string>;
  onSelect: (time: string) => void;
}) {
  const [open, setOpen] = useState(field === "start");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  return (
    <div
      className="relative"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        aria-label={field + " time"}
        aria-expanded={open}
        className="time"
        onClick={() => setOpen(!open)}
      >
        {value}
        <ChevronDown size={13} />
      </button>
      {open && (
        <div className="times">
          <div
            ref={(el) => {
              if (el)
                el.scrollTop =
                  Math.max(0, TIME_OPTIONS.indexOf(value) - 2) * 33;
            }}
          >
            {TIME_OPTIONS.map((t) => (
              <button
                key={t}
                disabled={usedTimes.has(t)}
                aria-pressed={t === value}
                onClick={() => {
                  onSelect(t);
                  setOpen(false);
                }}
              >
                {t}
                {usedTimes.has(t) ? (
                  <small>In use</small>
                ) : t === value ? (
                  <Check size={14} />
                ) : null}
              </button>
            ))}
          </div>
          <div className="border-t border-(--line) pt-1 text-[11px] leading-[14px] text-(--light)">
            Times already in your hours are greyed out.
          </div>
        </div>
      )}
    </div>
  );
}
