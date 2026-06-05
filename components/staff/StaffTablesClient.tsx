"use client";

import { startTableOrder } from "@/actions/restaurant.actions";
import { ReceiptText, Users } from "lucide-react";
import Link from "next/link";
import { useFormStatus } from "react-dom";

type StaffTableValue = {
  id: number;
  name: string;
  seats: number | null;
  status: "AVAILABLE" | "OCCUPIED" | "RESERVED" | "CLEANING";
  activeOrderId: number | null;
  activeOrder: {
    id: number;
    orderNumber: string;
    customerCount: number;
    paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
    total: string;
    itemCount: number;
  } | null;
};

type Props = {
  tables: StaffTableValue[];
  currencySymbol: string;
};

const statusClassNames: Record<StaffTableValue["status"], string> = {
  AVAILABLE: "badge-success",
  OCCUPIED: "badge-error",
  RESERVED: "badge-warning",
  CLEANING: "badge-info",
};

function StartOrderButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="btn btn-primary w-full"
    >
      {pending && <span className="loading loading-spinner loading-sm" />}
      {pending ? "Starting" : "Start Order"}
    </button>
  );
}

function currency(symbol: string, value: string | number) {
  return `${symbol}${Number(value).toFixed(2)}`;
}

export default function StaffTablesClient({ tables, currencySymbol }: Props) {
  return (
    <div className="p-3 lg:p-4">
      {tables.length === 0 ? (
        <div className="rounded-box bg-base-100 p-6 text-base-content/70 shadow-md">
          Create a table first.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {tables.map((table) => {
            const canStartOrder =
              table.status === "AVAILABLE" || table.status === "RESERVED";
            const activeOrder =
              table.status === "OCCUPIED" ? table.activeOrder : null;

            if (activeOrder) {
              return (
                <Link
                  key={table.id}
                  href={`/staff/orders/${activeOrder.id}`}
                  className="rounded-box border border-base-content/10 bg-base-100 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold">{table.name}</h2>
                      <div className="mt-1 flex items-center gap-2 text-sm opacity-70">
                        <Users size={16} />
                        {activeOrder.customerCount} customers
                      </div>
                    </div>
                    <div
                      className={`badge badge-soft ${
                        statusClassNames[table.status]
                      }`}
                    >
                      {table.status}
                    </div>
                  </div>

                  <div className="mt-4 rounded-box bg-base-200 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <ReceiptText size={18} className="shrink-0 opacity-70" />
                        <span className="truncate text-sm font-medium">
                          {activeOrder.orderNumber}
                        </span>
                      </div>
                      <span
                        className={`badge badge-soft ${
                          activeOrder.paymentStatus === "PAID"
                            ? "badge-success"
                            : "badge-warning"
                        }`}
                      >
                        {activeOrder.paymentStatus}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="opacity-60">Items</p>
                        <p className="font-semibold">{activeOrder.itemCount}</p>
                      </div>
                      <div className="text-right">
                        <p className="opacity-60">Bill</p>
                        <p className="text-lg font-bold">
                          {currency(currencySymbol, activeOrder.total)}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            }

            return (
              <div
                key={table.id}
                className={`rounded-box border bg-base-100 p-4 shadow-sm transition ${
                  canStartOrder
                    ? "border-base-content/10 hover:border-primary/50"
                    : "border-base-content/10 opacity-70"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">{table.name}</h2>
                    <div className="mt-1 flex items-center gap-2 text-sm opacity-70">
                      <Users size={16} />
                      {table.seats ? `${table.seats} seats` : "Seats not set"}
                    </div>
                  </div>
                  <div
                    className={`badge badge-soft ${
                      statusClassNames[table.status]
                    }`}
                  >
                    {table.status}
                  </div>
                </div>

                <form action={startTableOrder} className="mt-4">
                  <input type="hidden" name="tableId" value={table.id} />
                  <fieldset className="fieldset">
                    <legend className="fieldset-legend">Customers</legend>
                    <input
                      name="customerCount"
                      type="number"
                      min="1"
                      defaultValue={table.seats ?? 1}
                      className="input w-full"
                      required
                      disabled={!canStartOrder}
                    />
                  </fieldset>
                  <StartOrderButton disabled={!canStartOrder} />
                </form>

                {!canStartOrder && (
                  <div className="alert alert-warning alert-soft my-3">
                    This table is not available for a new order.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
