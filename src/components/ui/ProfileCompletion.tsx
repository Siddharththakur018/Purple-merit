"use client";

import { useState } from "react";
import AvatarUpload from "./AvatarUpload";
import FieldError from "./FieldError";
import { isUsernameTaken, type Profile } from "@/lib/demo-accounts";

const primary = "h-11 w-full cursor-pointer rounded-lg bg-zinc-900 font-semibold text-white disabled:cursor-default disabled:bg-zinc-200 disabled:text-zinc-400";

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 20);
}

export default function ProfileCompletion({ contact, onContinue }: {
  contact: string;
  onContinue: (profile: Pick<Profile, "firstName" | "lastName" | "username" | "avatar">) => void;
}) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);

  const taken = username.trim() !== "" && isUsernameTaken(username, contact);
  const suggestions = taken
    ? Array.from(
        new Set([
          `${slugify(username)}.${slugify(lastName) || "x"}`,
          `${slugify(username)}_${slugify(lastName).slice(0, 1) || "x"}`,
          `its${slugify(username)}`,
        ]),
      )
    : [];

  const otherFieldsFilled = firstName.trim() !== "" && lastName.trim() !== "" && username.trim() !== "" && !taken;
  const canContinue = otherFieldsFilled && !!avatar;

  return (
    <div className="px-5 py-[42px] text-center sm:px-[42px]">
      <h2 id="auth-title" className="text-lg font-semibold text-zinc-900">Complete your profile</h2>
      <p className="mt-1 text-sm text-zinc-600">This is how fans will see you.</p>

      <div className="mt-5">
        <AvatarUpload value={avatar} invalid={otherFieldsFilled && !avatar} onChange={setAvatar} />
      </div>

      <form
        className="mt-5 grid gap-4 text-left"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canContinue) return;
          onContinue({ firstName: firstName.trim(), lastName: lastName.trim(), username: username.trim(), avatar });
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm font-semibold text-zinc-900">
            First Name
            <input
              required
              value={firstName}
              placeholder="First name"
              onChange={(event) => {
                setFirstName(event.target.value);
                if (!usernameTouched) setUsername(slugify(event.target.value));
              }}
              className="h-11 rounded-lg border border-zinc-200 px-3 text-sm font-normal outline-none focus:border-zinc-500"
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-zinc-900">
            Last Name
            <input
              required
              value={lastName}
              placeholder="Last name"
              onChange={(event) => setLastName(event.target.value)}
              className="h-11 rounded-lg border border-zinc-200 px-3 text-sm font-normal outline-none focus:border-zinc-500"
            />
          </label>
        </div>

        <div>
          <label className="grid gap-1 text-sm font-semibold text-zinc-900">
            Username
            <input
              required
              value={username}
              placeholder="Choose a username"
              aria-invalid={taken}
              aria-describedby={taken ? "username-error" : undefined}
              onChange={(event) => {
                setUsernameTouched(true);
                setUsername(slugify(event.target.value));
              }}
              className={`h-11 rounded-lg border px-3 text-sm font-normal outline-none ${taken ? "border-red-600" : "border-zinc-200 focus:border-zinc-500"}`}
            />
          </label>
          {taken && (
            <div className="mt-2">
              <FieldError id="username-error" message="This username is already taken." />
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-zinc-500">Try:</span>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setUsername(s)}
                    className="cursor-pointer rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-700 hover:bg-zinc-200"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="mt-1.5 text-center text-xs text-zinc-500">creators.app/{username || "username"}</p>
        </div>

        <button className={primary} disabled={!canContinue}>
          Continue
        </button>
      </form>
    </div>
  );
}
