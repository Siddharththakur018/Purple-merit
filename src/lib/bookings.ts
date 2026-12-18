// Browser-only demo data for the Bookings dashboard. Never use these records to authorize server requests.

export type TimeRange = { start: string; end: string };
export type DayHours = { enabled: boolean; ranges: TimeRange[] };

export type UnavailableRange = {
  id: string;
  startDate: string;
  endDate: string;
  label: string;
};

export type AvailabilitySettings = {
  weekly: Record<string, DayHours>;
  unavailableDays: UnavailableRange[];
  rules: { breakMinutes: number; noticeHours: number; bookAheadDays: number };
  timezone: string;
};

export const dayOrder = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const defaultWeekly: Record<string, DayHours> = {
  Monday: {
    enabled: true,
    ranges: [
      { start: "10:00 AM", end: "1:00 PM" },
      { start: "3:00 PM", end: "6:00 PM" },
    ],
  },
  Tuesday: {
    enabled: true,
    ranges: [
      { start: "10:00 AM", end: "1:00 PM" },
      { start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  Wednesday: { enabled: true, ranges: [{ start: "10:00 AM", end: "6:00 PM" }] },
  Thursday: {
    enabled: true,
    ranges: [
      { start: "11:00 AM", end: "1:00 PM" },
      { start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  Friday: { enabled: true, ranges: [{ start: "10:00 AM", end: "4:00 PM" }] },
  Saturday: { enabled: true, ranges: [{ start: "11:00 AM", end: "2:00 PM" }] },
  Sunday: { enabled: false, ranges: [] },
};

export function buildTimeOptions() {
  const options: string[] = [];
  for (let totalMin = 6 * 60; totalMin <= 23 * 60 + 30; totalMin += 30) {
    const h24 = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    const period = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    options.push(`${h12}:${String(m).padStart(2, "0")} ${period}`);
  }
  return options;
}

const defaultRules = { breakMinutes: 15, noticeHours: 24, bookAheadDays: 30 };

// Local-date formatting (avoids the UTC day-shift that toISOString() can cause).
export function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function daysFromNow(days: number, hour: number, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function formatUnavailableRange(startDate: string, endDate: string) {
  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T00:00:00");
  const startMonth = start
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const endMonth = end
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  if (startDate === endDate) return `${startMonth} ${start.getDate()}`;
  if (startMonth === endMonth)
    return `${startMonth} ${start.getDate()}–${end.getDate()}`;
  return `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}`;
}

export function formatCallTiming(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-US", { weekday: "short" });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${day} ${time}`;
}

function availabilityKey(contact: string) {
  return "creators:demo:availability:" + contact.trim().toLowerCase();
}

export function getAvailability(contact: string): AvailabilitySettings {
  const raw = localStorage.getItem(availabilityKey(contact));
  if (raw) return JSON.parse(raw) as AvailabilitySettings;
  const start = toDateKey(daysFromNow(10, 0));
  const end = toDateKey(daysFromNow(13, 0));
  return {
    weekly: defaultWeekly,
    unavailableDays: [
      { id: "seed-trip", startDate: start, endDate: end, label: "Travelling" },
    ],
    rules: defaultRules,
    timezone: "Asia/Kolkata (IST)",
  };
}

export function saveAvailability(
  contact: string,
  settings: AvailabilitySettings,
) {
  localStorage.setItem(availabilityKey(contact), JSON.stringify(settings));
}

function stepKey(contact: string) {
  return "creators:demo:bookings-step1:" + contact.trim().toLowerCase();
}

export function isHoursStepDone(contact: string) {
  return localStorage.getItem(stepKey(contact)) === "done";
}

export function markHoursStepDone(contact: string) {
  localStorage.setItem(stepKey(contact), "done");
}

export type CallRequest = {
  id: string;
  from: string;
  kind: "fan" | "brand";
  medium: "Video" | "Voice";
  durationMin: number;
  scheduledAt: string;
  price: number;
  message: string;
  status: "pending" | "accepted" | "declined" | "cancelled";
  declineReason?: string;
  declineNote?: string;
  sendBookingLink?: boolean;
};

function liveStart() {
  return new Date(Date.now() - 2 * 60000).toISOString();
}

function createSeedRequests(): CallRequest[] {
  return [
    {
      id: "req-priya",
      from: "Priya Sharma",
      kind: "fan",
      medium: "Video",
      durationMin: 30,
      scheduledAt: daysFromNow(3, 16, 0).toISOString(),
      price: 1500,
      message:
        "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
      status: "pending",
    },
    {
      id: "req-rohan",
      from: "Rohan Mehta",
      kind: "fan",
      medium: "Voice",
      durationMin: 15,
      scheduledAt: daysFromNow(4, 11).toISOString(),
      price: 800,
      message: "Quick fitness Q&A, following up on your last reel.",
      status: "pending",
    },
    {
      id: "kabir",
      from: "Kabir Singh",
      kind: "fan",
      medium: "Video",
      durationMin: 30,
      scheduledAt: liveStart(),
      price: 1500,
      message: "Video consultation",
      status: "accepted",
    },
    {
      id: "ananya",
      from: "Ananya Rao",
      kind: "fan",
      medium: "Voice",
      durationMin: 15,
      scheduledAt: daysFromNow(2, 18).toISOString(),
      price: 800,
      message: "Voice consultation",
      status: "accepted",
    },
    {
      id: "meera",
      from: "Meera Iyer",
      kind: "fan",
      medium: "Video",
      durationMin: 30,
      scheduledAt: daysFromNow(5, 12).toISOString(),
      price: 1500,
      message: "Video consultation",
      status: "accepted",
    },
  ];
}

function requestsKey(contact: string) {
  return "creators:demo:requests:" + contact.trim().toLowerCase();
}

export function getRequests(contact: string): CallRequest[] {
  const key = requestsKey(contact);
  const raw = localStorage.getItem(key);
  const requests: CallRequest[] = raw ? JSON.parse(raw) : createSeedRequests();
  // Start the sample call once per demo session, including previously seeded browsers.
  if (
    contact.toLowerCase() === "demo@creators.app" &&
    !sessionStorage.getItem(key)
  ) {
    const kabir = requests.find(
      (r) => r.id === "kabir" && r.status === "accepted",
    );
    if (kabir && raw) {
      kabir.scheduledAt = liveStart();
      saveRequests(contact, requests);
    }
    sessionStorage.setItem(key, "started");
  }
  if (!raw) saveRequests(contact, requests);
  return requests;
}

export function saveRequests(contact: string, requests: CallRequest[]) {
  localStorage.setItem(requestsKey(contact), JSON.stringify(requests));
}

function notifiedKey(contact: string) {
  return "creators:demo:notified:" + contact.trim().toLowerCase();
}

export function hasNotified(contact: string, id: string) {
  const raw = localStorage.getItem(notifiedKey(contact));
  const seen: string[] = raw ? JSON.parse(raw) : [];
  return seen.includes(id);
}

export function markNotified(contact: string, id: string) {
  const raw = localStorage.getItem(notifiedKey(contact));
  const seen: string[] = raw ? JSON.parse(raw) : [];
  if (!seen.includes(id))
    localStorage.setItem(notifiedKey(contact), JSON.stringify([...seen, id]));
}

export const money = (r: CallRequest) => "₹" + r.price.toLocaleString("en-IN");
export const time = (date: Date) =>
  date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export function interval(r: CallRequest) {
  const start = new Date(r.scheduledAt);
  const end = new Date(+start + r.durationMin * 60000);
  return (
    (start.getHours() < 12 === end.getHours() < 12
      ? time(start).slice(0, -3)
      : time(start)) +
    " – " +
    time(end)
  );
}
export function callDay(r: CallRequest) {
  return new Date(r.scheduledAt).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
