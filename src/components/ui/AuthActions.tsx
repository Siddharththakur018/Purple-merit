"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import FieldError from "./FieldError";
import EmailFlow from "./EmailFlow";
import { hasAccount, rememberPhone } from "@/lib/demo-accounts";
import { checkTestContact } from "@/app/test-auth";

export default function AuthActions() {
  const { user, isLoading, logout } = useAuth();
  if (isLoading) return <div className="h-14 w-56" aria-busy="true" />;
  if (!user) return <GuestActions />;

  const contact = "email" in user ? user.email : user.phone;
  return (
    <div className="flex max-w-full items-center gap-3 font-sans text-sm text-zinc-900">
      <span role="status" className="hidden truncate sm:block sm:max-w-48" title={contact}>
        <span className="sr-only">Signed in as </span>{contact}
      </span>
      <Link href="/dashboard/bookings">Bookings</Link>
      <button type="button" onClick={logout}
        className="cursor-pointer rounded-lg bg-black px-4 py-3 text-white hover:bg-zinc-800">
        Log Out
      </button>
    </div>
  );
}

function GuestActions() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);

  function open() {
    setActive(true);
    dialog.current?.showModal();
  }

  return (
    <>
      <div className="flex items-center gap-3 text-sm sm:gap-6 sm:text-base">
        <button type="button" aria-haspopup="dialog" onClick={open} className="cursor-pointer">
          Sign In
        </button>
        <button type="button" aria-haspopup="dialog" onClick={open}
          className="cursor-pointer rounded-lg bg-black px-2 py-4 text-white">
          Join as a Creator
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="auth-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => setActive(false)}
        className="fixed top-1/2 left-1/2 m-0 h-fit -translate-x-1/2 -translate-y-1/2 max-h-[90dvh] w-[calc(100%-2rem)] max-w-[496px] overflow-y-auto rounded-[20px] border border-zinc-200 bg-white p-0 font-sans text-sm text-[#343344] shadow-lg backdrop:bg-white/70"
      >
        <div className="relative text-center">
          {active && <AuthForm />}
        </div>
      </dialog>
    </>
  );
}

const emailError = "Please enter a valid email address.";
const codeMismatch = "That code didn't match. Try again.";
const primary = "h-[42px] w-full cursor-pointer rounded-lg bg-zinc-900 font-semibold text-white disabled:cursor-default disabled:bg-zinc-200 disabled:text-zinc-400";

function AuthForm() {
  const { signIn } = useAuth();
  const [mobile, setMobile] = useState(false);
  const [contact, setContact] = useState("");
  const [step, setStep] = useState<"contact" | "code" | "login" | "create">("contact");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [code, setCode] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const digits = contact.replace(/[ ()-]/g, "");
  const canContinue = mobile ? /^(?:[+]91)?[0-9]{10}$/.test(digits) : contact.trim().length > 0;
  const destination = mobile
    ? "+91 " + digits.slice(-10, -5) + " " + digits.slice(-5)
    : contact;

  async function submit(verify: boolean) {
    setPending(true);
    setError("");
    try {
      if (!mobile) {
        setStep(hasAccount(contact) ? "login" : "create");
        return;
      }
      const message = await checkTestContact(contact, verify ? code : undefined);
      if (message) {
        setError(message === "invalid-code" ? codeMismatch : message);
        input.current?.select();
      } else if (verify) {
        rememberPhone(contact);
        signIn("+91" + contact);
      } else {
        setCode("");
        setSeconds(30);
        setStep("code");
        input.current?.focus();
      }
    } catch {
      setError("Could not complete sign-in. Check browser storage and try again.");
    } finally {
      setPending(false);
    }
  }

  const wrongCode = error === codeMismatch;
  const invalidEmail = !mobile && error === emailError;
  const feedback = error && <p role="alert" className="text-sm text-red-700">{error}</p>;

  if (step === "login" || step === "create") {
    return <EmailFlow email={contact} initial={step} edit={() => setStep("contact")} />;
  }

  if (step === "code") return (
    <form className="grid gap-5 px-5 py-10 text-left sm:px-[42px]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending && code.length === 6) submit(true);
      }}>
      <button type="button" aria-label="Back" disabled={pending}
        className="-my-2 w-9 cursor-pointer text-lg text-zinc-600"
        onClick={() => {
          setStep("contact");
          setError("");
          setSeconds(0);
        }}>←</button>
      <div>
        <h2 id="auth-title" className="text-base font-medium">Enter verification code</h2>
        <p className="mt-1 break-words text-zinc-600">Enter the 6-digit test code for {destination}. No SMS was sent.</p>
      </div>
      <label className="relative flex justify-between gap-1">
        <input ref={input} autoFocus aria-label="Six-digit verification code"
          aria-invalid={wrongCode} aria-describedby={error ? "code-error" : undefined}
          className="peer absolute inset-0 z-10 size-full cursor-text opacity-0"
          inputMode="numeric" autoComplete="one-time-code" readOnly={pending}
          value={code} onChange={(event) => {
            setCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6));
            setError("");
          }} />
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} aria-hidden="true"
            className={`grid aspect-square w-full max-w-12 place-items-center rounded-lg border text-lg font-medium ${wrongCode
              ? "border-red-600 text-red-600"
              : i === Math.min(5, code.length) ? "border-zinc-200 peer-focus:border-zinc-600" : "border-zinc-200"}`}>
            {code[i]}
          </span>
        ))}
      </label>
      {error && <FieldError id="code-error" message={error} />}
      <div className="text-center text-xs text-zinc-600">
        Didn’t get a code?{" "}
        <button type="button" disabled={pending || seconds > 0} onClick={() => submit(false)}
          className="cursor-pointer text-zinc-800 enabled:underline disabled:cursor-default">
          {seconds ? `Resend in 00:${String(seconds).padStart(2, "0")}` : "Resend"}
        </button>
      </div>
      <button className={primary} disabled={pending || code.length !== 6}>Verify</button>
    </form>
  );

  return (
    <>
      <div className="px-5 pt-[42px] pb-7 sm:px-[42px]">
        <div aria-hidden="true" className="mx-auto mb-5 size-[62px] rounded-full bg-[repeating-conic-gradient(#eee_0_25%,#fafafa_0_50%)] bg-size-[8px_8px]" />
        <h2 id="auth-title" className="text-lg font-semibold">Welcome to Creators.app</h2>
        <p className="mt-1 text-zinc-600">Please sign in or sign up below.</p>
        <form noValidate className="mt-6 grid gap-5" onSubmit={(event) => {
          event.preventDefault();
          if (!canContinue || pending) return;
          if (!mobile && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(contact)) {
            setError(emailError);
            return;
          }
          submit(false);
        }}>
          <div className="flex flex-wrap justify-between gap-1 font-semibold">
            <label htmlFor="auth-contact">{mobile ? "Mobile number" : "Email"}</label>
            <button type="button" disabled={pending} className="flex items-center gap-1.5 cursor-pointer text-zinc-600 hover:underline"
              onClick={() => {
                setMobile(!mobile);
                setContact("");
                setError("");
              }}>
              {!mobile && <svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor">
                <rect x="2.5" y="1" width="7" height="12" rx="1" />
                <path d="M3 3h6M3 11h6" />
              </svg>}
              {mobile ? "✉  Use Email" : "Use Mobile Number"}
            </button>
          </div>
          <div className={`flex h-12 items-center rounded-lg border px-3 text-base sm:text-sm ${invalidEmail
            ? "border-red-600"
            : "border-zinc-200 focus-within:ring-2 focus-within:ring-zinc-500"}`}>
            {mobile && <span className={contact ? "mr-1" : "mr-1 text-zinc-500"}>+91</span>}
            <input key={String(mobile)} id="auth-contact"
              aria-invalid={invalidEmail} aria-describedby={invalidEmail ? "email-error" : undefined}
              type={mobile ? "tel" : "email"}
              autoComplete={mobile ? "tel" : "email"} required readOnly={pending}
              inputMode={mobile ? "numeric" : "email"}
              value={contact} onChange={(event) => {
                const value = event.target.value;
                setContact(mobile
                  ? value.replace(/[^0-9]/g, "").replace(/^91(?=[0-9]{10}$)/, "").slice(0, 10)
                  : value);
                setError("");
              }}
              placeholder={mobile ? "00000 00000" : "you@email.com"}
              className="h-full min-w-0 flex-1 outline-none" />
          </div>
          {invalidEmail ? (
            <div className="-mt-4"><FieldError id="email-error" message={emailError} /></div>
          ) : feedback}
          <button className={primary} disabled={!canContinue || pending}>
            {mobile ? "Send Code" : "Continue with Email"}
          </button>
        </form>
      </div>
      {!mobile && (
          <div className="grid gap-2 border-t border-zinc-100 px-5 pt-7 pb-[42px] sm:px-[42px]">
            {["Google", "Apple"].map((provider) => (
              <button key={provider} type="button" onClick={() => setError("Social sign-in is not connected yet.")}
                className="flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 font-semibold hover:bg-zinc-100">
                {provider === "Google" ? (
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18" fill="none" strokeWidth="3.4">
                    <path stroke="#ea4335" d="M2.5 5.8A7.2 7.2 0 0 1 14 3.8" />
                    <path stroke="#fbbc05" d="M2.5 5.8a7.2 7.2 0 0 0 0 6.4" />
                    <path stroke="#34a853" d="M2.5 12.2A7.2 7.2 0 0 0 14 14.3" />
                    <path stroke="#4285f4" d="M14 14.3Q16.2 12.5 16 9H9" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                    <path d="M8 4C8 2 9.6.3 11.6 0c0 2-1.4 3.8-3.6 4ZM14.5 5.6c-2.8 2-2 5.2.5 6.1-2.8 6.7-4.2 3.4-6.8 3.4-2.3 0-3.1 2.4-5.3-.9C-.6 9 1.6 4.2 5 4.2c1.5 0 2.2.8 3.2.8 1.4 0 3.7-2.1 6.3.6Z" />
                  </svg>
                )}
                Sign in with {provider}
              </button>
            ))}
          </div>
      )}
    </>
  );
}
