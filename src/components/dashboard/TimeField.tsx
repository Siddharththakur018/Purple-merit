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
      className="relative [&+div]:ml-3.5 [&+div]:before:absolute [&+div]:before:top-2 [&+div]:before:-left-[15px] [&+div]:before:content-['–']"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        aria-label={field + " time"}
        aria-expanded={open}
        className="flex h-[34px] w-[92px] items-center justify-center gap-1.5 rounded-lg border border-(--line) bg-white font-medium aria-expanded:border-[1.5px] aria-expanded:border-(--ink) max-[481px]:w-20 max-[481px]:text-xs"
        onClick={() => setOpen(!open)}
      >
        {value}
        <ChevronDown size={13} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 z-15 w-[190px] rounded-xl border border-(--line) bg-white p-1.5 shadow-[0_10px_24px_#0002] max-[481px]:[div+div>&]:-left-[65px]">
          <div
            className="max-h-[198px] overflow-auto [scrollbar-width:none]"
            ref={(el) => {
              if (el)
                el.scrollTop =
                  Math.max(0, TIME_OPTIONS.indexOf(value) - 2) * 33;
            }}
          >
            {TIME_OPTIONS.map((t) => (
              <button
                className="flex h-[33px] w-full items-center justify-between rounded-lg px-2.5 disabled:text-[#c2bfca] aria-pressed:bg-(--soft) aria-pressed:font-[650] enabled:hover:bg-(--soft) enabled:hover:font-[650]"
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
