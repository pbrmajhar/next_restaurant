"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { createUser, updateUser } from "@/actions/auth.actions";
import { roleValues } from "@/lib/zod";
import ImageUpload from "./ImageUpload";

const initialState = {
  errors: {},
  values: {
    id: null,
    name: null,
    email: null,
    role: null,
    photo: null,
  },
};

export type UserFormValue = {
  id: number;
  name: string | null;
  email: string;
  role: (typeof roleValues)[number];
  image: string | null;
};

type Props = {
  user?: UserFormValue | null;
  onCancel?: () => void;
  onSaved?: () => void;
};

export default function CreateUserForm({ user, onCancel, onSaved }: Props) {
  const isEditing = Boolean(user);
  const action = isEditing ? updateUser : createUser;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [preview, setPreview] = useState(user?.image ?? "");
  const [uploadResetKey, setUploadResetKey] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      queueMicrotask(() => {
        setPreview("");
        setUploadResetKey((key) => key + 1);
        onSaved?.();
      });
    }
  }, [onSaved, state]);

  return (
    <form ref={formRef} action={formAction} className="text-base md:text-xl">
      {user && <input type="hidden" name="id" value={user.id} />}
      <fieldset className="fieldset mb-3">
        <ImageUpload
          key={uploadResetKey}
          preview={preview}
          setPreview={setPreview}
          error={state?.errors?.image?.[0]}
        />
      </fieldset>
      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">User name</legend>
        <input
          name="name"
          type="text"
          defaultValue={(state?.values?.name as string) ?? user?.name ?? ""}
          className={`input w-full ${state?.errors?.name ? "input-error" : ""}`}
          placeholder="User name"
        />
      </fieldset>
      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Email</legend>
        <input
          name="email"
          type="email"
          defaultValue={(state?.values?.email as string) ?? user?.email ?? ""}
          className={`input w-full ${
            state?.errors?.email ? "input-error" : ""
          }`}
          placeholder="Email"
        />
      </fieldset>
      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Password</legend>
        <input
          name="password"
          type="password"
          required={!isEditing}
          className={`input w-full ${
            state?.errors?.password ? "input-error" : ""
          }`}
          placeholder={isEditing ? "Leave blank to keep password" : "Password"}
        />
      </fieldset>
      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Roles</legend>
        <select
          name="role"
          defaultValue={(state?.values?.role as string) ?? user?.role ?? ""}
          className={`select w-full ${
            state?.errors?.role ? "input-error" : ""
          }`}
        >
          <option disabled={true}>Select Role</option>
          {roleValues.map((role) => (
            <option key={role} value={role}>
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </fieldset>
      <div className="flex gap-2">
        {isEditing && (
          <button type="button" onClick={onCancel} className="btn flex-1">
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary flex-1"
        >
          {pending && <span className="loading loading-spinner loading-sm" />}
          {pending
            ? isEditing
              ? "Updating"
              : "Creating"
            : isEditing
              ? "Update"
              : "Create"}
        </button>
      </div>
    </form>
  );
}
