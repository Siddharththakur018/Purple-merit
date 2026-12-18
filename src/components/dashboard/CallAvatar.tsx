"use client";

import Image from "next/image";
import { useState } from "react";
import type { CallRequest } from "@/lib/bookings";

const photos = new Map([
  ["req-priya", "/calls/req-priya.png"],
  ["req-rohan", "/calls/req-rohan.png"],
  ["kabir", "/calls/kabir.png"],
  ["ananya", "/calls/ananya.png"],
  ["meera", "/calls/meera.png"],
]);

const sizes = {
  row: "size-6 bg-(--soft) text-[#353343]",
  panel: "size-[52px] bg-(--soft) text-xl",
  next: "size-10 bg-white/10 text-[15px]",
};

export default function CallAvatar({
  call,
  size = "row",
}: {
  call: CallRequest;
  size?: keyof typeof sizes;
}) {
  const src = photos.get(call.id);
  const [failed, setFailed] = useState<string>();
  return (
    <b
      className={
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full " +
        sizes[size]
      }
    >
      {src && failed !== src ? (
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          className="object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        call.from[0]
      )}
    </b>
  );
}
