import { getRequests, markHoursStepDone } from "./bookings";

const demoEmail = "demo@creators.app";

// Browser-only demo data. Never use these records to authorize server requests.
function emailKey(email: string) {
  return "creators:demo:email:" + email.trim().toLowerCase();
}

export function hasAccount(email: string) {
  return email.trim().toLowerCase() === demoEmail || localStorage.getItem(emailKey(email)) !== null;
}

async function derive(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2", salt: encoder.encode(salt), iterations: 600000, hash: "SHA-256",
  }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export async function createAccount(email: string, password: string) {
  const salt = crypto.randomUUID();
  const hash = await derive(password, salt);
  if (hasAccount(email)) return false;
  localStorage.setItem(emailKey(email), JSON.stringify({ salt, hash }));
  return true;
}

export async function login(email: string, password: string) {
  const record = localStorage.getItem(emailKey(email));
  if (!record && email.trim().toLowerCase() === demoEmail) {
    if (password !== "Creator123!") return false;
    if (!getProfile(email)) {
      saveProfile(email, {
        firstName: "Aanya", lastName: "Kapoor", username: "aanya",
        avatar: null, theme: { color: "purple", font: "Geist" },
      });
      markHoursStepDone(demoEmail);
    }
    return true;
  }
  if (!record) return false;
  const { salt, hash } = JSON.parse(record);
  return await derive(password, salt) === hash;
}

export function rememberPhone(number: string) {
  const key = "creators:demo:phone:+91" + number;
  if (!localStorage.getItem(key)) localStorage.setItem(key, "verified");
}

export type Profile = {
  firstName: string;
  lastName: string;
  username: string;
  avatar: string | null;
  theme: { color: string; font: string };
};

const profilePrefix = "creators:demo:profile:";

function profileKey(contact: string) {
  return profilePrefix + contact.trim().toLowerCase();
}

export function getProfile(contact: string): Profile | null {
  const raw = localStorage.getItem(profileKey(contact));
  return raw ? (JSON.parse(raw) as Profile) : null;
}

export function saveProfile(contact: string, profile: Profile) {
  localStorage.setItem(profileKey(contact), JSON.stringify(profile));
}

export function isUsernameTaken(username: string, exceptContact?: string) {
  const needle = username.trim().toLowerCase();
  if (!needle) return false;
  const exceptKey = exceptContact ? profileKey(exceptContact) : null;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(profilePrefix) || key === exceptKey) continue;
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      const profile = JSON.parse(raw) as Profile;
      if (profile.username?.toLowerCase() === needle) return true;
    } catch {
      continue;
    }
  }
  return false;
}

const sessionKey = "creators:demo:session";
const sessionChanged = "creators:session-changed";

export function readSession() {
  try {
    const contact = localStorage.getItem(sessionKey);
    if (!contact) return null;
    const exists = contact.includes("@")
      ? hasAccount(contact)
      : /^\+91\d+$/.test(contact) &&
        localStorage.getItem("creators:demo:phone:" + contact) === "verified";
    return exists ? contact : null;
  } catch {
    return null;
  }
}

export function saveSession(contact: string | null) {
  if (contact) {
    // Seed the schedule at sign-in, before onboarding or dashboard navigation.
    getRequests(contact);
    localStorage.setItem(sessionKey, contact.trim().toLowerCase());
  } else localStorage.removeItem(sessionKey);
  window.dispatchEvent(new Event(sessionChanged));
}

export function subscribeSession(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(sessionChanged, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(sessionChanged, refresh);
  };
}
