import { useEffect, useRef, type ReactNode } from "react";
const variants = {
  default:
    "m-auto w-[min(440px,94vw)] p-4 md:p-6 backdrop:bg-[#18171e]/45 [&_h2]:text-lg/6!",
  calendar:
    "mx-auto mt-[min(6dvh,60px)] mb-auto grid max-h-[88dvh]! w-[min(560px,94vw)] gap-[18px] p-4 min-[901px]:p-7 backdrop:bg-[#18171e]/45 [&_h2]:text-xl/6!",
  request:
    "m-0 ml-auto h-dvh max-h-dvh! w-[min(500px,100vw)] max-w-screen rounded-l-2xl! rounded-r-none! p-4 min-[551px]:p-7 backdrop:bg-[#18171e38] [&_h2]:text-[19px]/[26px]!",
  decline:
    "m-auto w-[min(560px,94vw)] p-4 min-[551px]:p-7 backdrop:bg-[#18171e]/45 [&_h2]:text-[19px]/[26px]!",
};

export default function Modal({
  children,
  close,
  label,
  variant = "default",
}: {
  children: ReactNode;
  close: () => void;
  label: string;
  variant?: "default" | "calendar" | "request" | "decline";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector("textarea")?.focus({ preventScroll: true });
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
      className={
        "max-h-[94dvh] rounded-[18px] text-(--ink) shadow-[0_10px_25px_#0003] " +
        variants[variant]
      }
    >
      {children}
    </dialog>
  );
}
