"use client";

import { useActionState } from "react";
import { LoaderCircle, LogIn } from "lucide-react";
import { loginAction } from "@/app/admin/actions";
import { initialLoginState } from "@/lib/admin/types";
import {
  adminButtonClass,
  adminInputClass,
  adminLabelClass,
} from "@/components/admin/fieldStyles";

export function LoginForm({ disabled = false }: { disabled?: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, initialLoginState);

  return (
    <form action={formAction} className="mt-8">
      <label htmlFor="admin-password" className={adminLabelClass}>
        Admin password
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        disabled={disabled || pending}
        className={adminInputClass}
        aria-describedby={state.error ? "login-error" : undefined}
        aria-invalid={state.error ? true : undefined}
      />

      {state.error ? (
        <p id="login-error" role="alert" className="mt-2 text-xs leading-5 text-accent">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={disabled || pending}
        className={`${adminButtonClass} mt-5 w-full`}
      >
        {pending ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" strokeWidth={1.8} />
        ) : (
          <LogIn aria-hidden="true" className="size-4" strokeWidth={1.8} />
        )}
        {pending ? "Checking access" : "Enter admin"}
      </button>

      <p className="mt-4 border-t border-line pt-4 font-mono text-[0.625rem] leading-5 tracking-[0.06em] text-faint">
        Session cookies are HttpOnly, SameSite=strict, and expire after eight hours.
      </p>
    </form>
  );
}
