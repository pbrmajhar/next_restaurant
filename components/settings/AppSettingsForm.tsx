"use client";

import {
  updateAppSettings,
  type SettingsState,
} from "@/actions/settings.actions";
import { useActionState, useState } from "react";

type AppSettingsValue = {
  restaurantName: string;
  currencySymbol: string;
  currencyCode: string;
  taxRate: string;
};

type Props = {
  settings: AppSettingsValue;
};

const initialState: SettingsState = {
  errors: {},
  values: {},
  message: "",
};

const currencyOptions = [
  { symbol: "$", code: "USD", label: "US Dollar" },
  { symbol: "¥", code: "JPY", label: "Japanese Yen" },
  { symbol: "£", code: "GBP", label: "British Pound" },
  { symbol: "€", code: "EUR", label: "Euro" },
  { symbol: "৳", code: "BDT", label: "Bangladeshi Taka" },
  { symbol: "₹", code: "INR", label: "Indian Rupee" },
] as const;

export default function AppSettingsForm({ settings }: Props) {
  const [state, formAction, pending] = useActionState(
    updateAppSettings,
    initialState,
  );
  const [selectedCurrency, setSelectedCurrency] = useState(
    `${settings.currencySymbol}|${settings.currencyCode}`,
  );

  const [selectedSymbol, selectedCode] = selectedCurrency.split("|");

  return (
    <form action={formAction} className="space-y-4">
      {state?.message && (
        <div
          className={`alert alert-soft ${
            state.success ? "alert-success" : "alert-error"
          }`}
        >
          {state.message}
        </div>
      )}

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Restaurant name</legend>
        <input
          name="restaurantName"
          type="text"
          defaultValue={
            (state?.values?.restaurantName as string) ??
            settings.restaurantName
          }
          className={`input w-full ${
            state?.errors?.restaurantName ? "input-error" : ""
          }`}
          placeholder="Restaurant"
        />
        {state?.errors?.restaurantName?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.restaurantName[0]}
          </span>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Currency</legend>
        <select
          value={selectedCurrency}
          className="select w-full"
          onChange={(event) => {
            setSelectedCurrency(event.target.value);
          }}
        >
          {currencyOptions.map((option) => (
            <option
              key={option.code}
              value={`${option.symbol}|${option.code}`}
            >
              {option.symbol} {option.code} - {option.label}
            </option>
          ))}
        </select>
        <input
          type="hidden"
          name="currencySymbol"
          value={(state?.values?.currencySymbol as string) ?? selectedSymbol}
          readOnly
        />
        <input
          type="hidden"
          name="currencyCode"
          value={(state?.values?.currencyCode as string) ?? selectedCode}
          readOnly
        />
        {(state?.errors?.currencySymbol?.[0] ||
          state?.errors?.currencyCode?.[0]) && (
          <span className="label-text-alt text-error">
            {state.errors.currencySymbol?.[0] ?? state.errors.currencyCode?.[0]}
          </span>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Tax rate (%)</legend>
        <input
          name="taxRate"
          type="number"
          min="0"
          max="100"
          step="0.01"
          defaultValue={(state?.values?.taxRate as string) ?? settings.taxRate}
          className={`input w-full ${state?.errors?.taxRate ? "input-error" : ""}`}
        />
        {state?.errors?.taxRate?.[0] && (
          <span className="label-text-alt text-error">
            {state.errors.taxRate[0]}
          </span>
        )}
      </fieldset>

      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending && <span className="loading loading-spinner loading-sm" />}
        {pending ? "Saving" : "Save Settings"}
      </button>
    </form>
  );
}
