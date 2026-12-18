import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import FieldError from "./FieldError";
import { useState } from "react";
import { createAccount, getProfile, login } from "@/lib/demo-accounts";

type Step = "login" | "create" | "reset" | "inbox";

const titles = {
  login: "Enter your password",
  create: "Create a password",
  reset: "Reset your password",
  inbox: "Check your inbox",
};

const primary = "h-[43px] w-full cursor-pointer rounded-lg bg-zinc-900 font-semibold text-white hover:bg-zinc-800 disabled:cursor-default disabled:bg-zinc-200 disabled:text-zinc-400";

export default function EmailFlow({ email, initial, edit }: {
  email: string;
  initial: "login" | "create";
  edit: () => void;
}) {
  const [step, setStep] = useState<Step>(initial);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { signIn } = useAuth();
  const [resent, setResent] = useState(false);
  const creating = step === "create";
  const valid = creating
    ? password.length >= 8 && /[a-z]/i.test(password) && /[0-9]/.test(password) && /[^a-z0-9\s]/i.test(password)
    : password.length > 0;

  const passwordError = creating && password.length > 0 && !valid
    ? "Password must be 8+ characters and include a letter, a number, and a symbol."
    : error;

  const descriptions = {
    login: "Welcome back! Enter your password to continue.",
    create: "This demo account stays in this browser. Use a test password.",
    reset: "We’ll send a reset link to the email above.",
    inbox: `We've sent a reset link to ${email}.`,
  };

  function go(next: Step) {
    setPassword("");
    setVisible(false);
    setError("");
    setResent(false);
    setStep(next);
  }

  async function submit() {
    if (!valid || pending) return;
    setPending(true);
    try {
      const success = creating
        ? await createAccount(email, password)
        : await login(email, password);
      if (success) {
        setPassword("");
        signIn(email);
        if (getProfile(email)) router.push("/dashboard/bookings");
      } else {
        setError(creating ? "Account already exists. Go back and log in." : "Incorrect password. Try again or reset it.");
      }
    } catch {
      setError("Check that browser storage is enabled and use localhost or HTTPS.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-[22px] px-5 py-[42px] text-left sm:px-[42px]">
      <button type="button" aria-label="Back" disabled={pending}
        className="-my-2 h-8 w-9 cursor-pointer text-left text-zinc-600"
        onClick={() => step === "inbox" ? go("reset") : step === "reset" ? go("login") : edit()}>
        ←
      </button>
      <div className="flex min-h-[50px] items-center justify-between gap-3 rounded-lg bg-[#f2f0ed] px-3.5">
        <span className="break-all">{email}</span>
        <button type="button" disabled={pending} onClick={edit}
          className="cursor-pointer font-semibold text-zinc-900 hover:underline">Edit</button>
      </div>
      <div>
        {(step === "reset" || step === "inbox") && (
          <p className="mb-2 text-xs text-zinc-500">Demo only · Email delivery is simulated.</p>
        )}
        <h2 id="auth-title" className="text-base font-medium">{titles[step]}</h2>
        <p className="mt-1 break-words text-zinc-600">{descriptions[step]}</p>
      </div>
      {step === "reset" ? (
        <button autoFocus className={primary} onClick={() => go("inbox")}>Send Reset Link</button>
      ) : step === "inbox" ? (
        <>
          <button autoFocus className={primary} onClick={() => go("login")}>Back to Log In</button>
          <p className="text-xs text-zinc-500" role="status">
            {resent ? "We've sent another reset link." : <>Didn’t get it?{" "}
              <button className="cursor-pointer hover:underline" onClick={() => setResent(true)}>Resend link</button>
            </>}
          </p>
        </>
      ) : (
        <form className="grid gap-[22px]" onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}>
          <div>
            <input type="hidden" autoComplete="username" value={email} />
            <div className={`flex h-[50px] items-center rounded-lg border ${passwordError
              ? "border-red-600"
              : "border-zinc-200 focus-within:border-zinc-500"}`}>
              <input autoFocus required readOnly={pending} type={visible ? "text" : "password"}
                autoComplete={creating ? "new-password" : "current-password"}
                aria-label={titles[step]} placeholder={titles[step]}
                aria-invalid={!!passwordError}
                aria-describedby={passwordError ? "password-error" : creating ? "password-help" : undefined}
                value={password} onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                className="h-full min-w-0 flex-1 px-3.5 text-base outline-none sm:text-sm" />
              <button type="button" aria-label={visible ? "Hide password" : "Show password"}
                className="grid size-11 cursor-pointer place-items-center" onClick={() => setVisible(!visible)}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M1.5 12Q12 -2 22.5 12Q12 26 1.5 12Z" />
                  <circle cx="12" cy="12" r="3.5" />
                  {visible && <path d="M3 3L21 21" />}
                </svg>
              </button>
            </div>
            {passwordError && (
              <div className="mt-2">
                <FieldError id="password-error" message={passwordError} />
              </div>
            )}
            {creating && !passwordError && (
              <p id="password-help" className="mt-2 text-[11px] text-zinc-500">
                Use 8+ characters with a mix of letters, numbers &amp; symbols.
              </p>
            )}
            {!creating && (
              <button type="button" disabled={pending} onClick={() => go("reset")}
                className="mt-2 ml-auto block cursor-pointer font-semibold text-zinc-900 hover:underline">
                Forgot password?
              </button>
            )}
          </div>
          <button disabled={!valid || pending} className={primary}>
            {creating ? "Create Account" : "Log In"}
          </button>
        </form>
      )}
    </div>
  );
}
