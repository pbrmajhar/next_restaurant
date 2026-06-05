"use client";

import { loginAction } from "@/actions/auth.actions";
import { useActionState } from "react";

const initialState = {
  message: "",
};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form className="space-y-4" action={formAction}>
      {state?.message && (
        <div className="alert alert-error alert-soft">{state.message}</div>
      )}

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Email</legend>
        <input
          type="email"
          name="email"
          className="input input-bordered w-full"
          placeholder="name@example.com"
          required
        />
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Password</legend>
        <input
          type="password"
          name="password"
          className="input input-bordered w-full"
          placeholder="Password"
          required
        />
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full mt-2"
      >
        {pending && <span className="loading loading-spinner loading-sm" />}
        {pending ? "Signing in" : "Sign In"}
      </button>
    </form>
  );
}
