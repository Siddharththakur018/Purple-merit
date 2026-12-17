"use server";

export async function checkTestContact(contact: string, code?: string) {
  if (process.env.NODE_ENV !== "development" || !process.env.TEST_OTP)
    return "Test verification is unavailable.";
  if (typeof contact !== "string" || !/^\d{10}$/.test(contact))
    return "Enter a 10-digit mobile number.";
  if (code !== undefined && code !== process.env.TEST_OTP)
    return "invalid-code";
  return null;
}
