"use client";

import {
  createRestaurantTable,
  type TableState,
  updateRestaurantTable,
} from "@/actions/restaurant.actions";
import { tableStatusValues } from "@/lib/zod";
import { useActionState, useEffect, useRef } from "react";

const initialState: TableState = {
  errors: {},
  values: {
    id: null,
    name: null,
    seats: null,
    status: null,
  },
  message: "",
};

export type RestaurantTableValue = {
  id: number;
  name: string;
  seats: number | null;
  status: (typeof tableStatusValues)[number];
  _count: {
    orders: number;
  };
};

type Props = {
  table?: RestaurantTableValue | null;
  onCancel?: () => void;
  onSaved?: () => void;
};

export default function RestaurantTableForm({
  table,
  onCancel,
  onSaved,
}: Props) {
  const isEditing = Boolean(table);
  const action = isEditing ? updateRestaurantTable : createRestaurantTable;
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      queueMicrotask(() => {
        onSaved?.();
      });
    }
  }, [onSaved, state]);

  return (
    <form ref={formRef} action={formAction} className="text-base md:text-xl">
      {table && <input type="hidden" name="id" value={table.id} />}

      {state?.message && (
        <div className="alert alert-error alert-soft mb-3">{state.message}</div>
      )}

      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Table name</legend>
        <input
          name="name"
          type="text"
          defaultValue={(state?.values?.name as string) ?? table?.name ?? ""}
          className={`input w-full ${state?.errors?.name ? "input-error" : ""}`}
          placeholder="Table 1"
        />
        {state?.errors?.name?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.name[0]}
          </span>
        )}
      </fieldset>

      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Seats</legend>
        <input
          name="seats"
          type="number"
          min="1"
          defaultValue={
            (state?.values?.seats as string) ?? table?.seats?.toString() ?? ""
          }
          className={`input w-full ${state?.errors?.seats ? "input-error" : ""}`}
          placeholder="4"
        />
        {state?.errors?.seats?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.seats[0]}
          </span>
        )}
      </fieldset>

      <fieldset className="fieldset mb-3">
        <legend className="fieldset-legend">Status</legend>
        <select
          name="status"
          defaultValue={
            (state?.values?.status as string) ?? table?.status ?? "AVAILABLE"
          }
          className={`select w-full ${
            state?.errors?.status ? "input-error" : ""
          }`}
        >
          {tableStatusValues.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        {state?.errors?.status?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.status[0]}
          </span>
        )}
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
