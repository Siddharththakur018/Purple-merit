// Shared Tailwind utilities for dashboard pages and controls.
export const workspace =
  "px-4 pt-4 pb-[102px] text-[13px]/[18px] min-[768px]:px-5 md:pt-[26px] md:pb-[108px] min-[1301px]:pr-10 min-[1301px]:pl-[34px] [&_h1]:text-2xl/[30px] [&_h1]:font-bold [&_h1]:tracking-[-0.03em] [&_h2]:text-base/[21px] [&_h2]:font-bold [&_h3]:text-[15px]/5 [&_h3]:font-bold [&_p]:text-(--muted) [&_header]:flex [&_header]:flex-wrap [&_header]:items-center [&_header]:justify-between [&_header]:gap-3 [&_header_p]:mt-1.5 [&_header_p]:text-sm";

export const panel = "min-w-0 rounded-[14px] border border-(--line) p-5";

const control =
  "inline-flex items-center justify-center gap-[9px] rounded-[10px] border px-3.5 whitespace-nowrap";
export const action = control + " min-h-[35px] border-(--line) font-[650]";
export const solid =
  control +
  " min-h-[35px] border-transparent bg-(--ink) font-[650] text-white disabled:bg-[#edeae7] disabled:text-[#a29fa9] aria-busy:bg-[#353343]! aria-busy:text-white!";
export const largeButton =
  " min-h-10! px-2.5! text-xs md:px-[17px]! md:text-sm";
export const picker =
  control +
  " relative h-[39px] border-(--line) font-medium text-[#353343] focus-within:outline-2 [&_select]:absolute [&_select]:inset-0 [&_select]:w-full [&_select]:opacity-0 max-[481px]:gap-[3px] max-[481px]:px-[7px] max-[481px]:text-xs";
