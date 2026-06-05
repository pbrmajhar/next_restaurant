"use client";

import {
  addOrderItem,
  changeOrderItemQuantity,
  payCashOrder,
  placeOrder,
  removeOrderItem,
} from "@/actions/restaurant.actions";
import { Minus, Plus, Trash } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";

type MenuItemValue = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  categoryId: number;
};

type MenuCategoryValue = {
  id: number;
  name: string;
  items: MenuItemValue[];
};

type OrderItemValue = {
  id: number;
  itemName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
};

type OrderValue = {
  id: number;
  orderNumber: string;
  customerCount: number;
  status: string;
  paymentStatus: string;
  subtotal: string;
  tax: string;
  total: string;
  table: {
    name: string;
  } | null;
  staffName: string | null;
  items: OrderItemValue[];
};

type Props = {
  order: OrderValue;
  categories: MenuCategoryValue[];
  currencySymbol: string;
};

function SubmitIconButton({
  children,
  className,
  label,
  disabled = false,
}: {
  children: React.ReactNode;
  className: string;
  label: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className={className}
      aria-label={label}
    >
      {pending ? <span className="loading loading-spinner loading-xs" /> : children}
    </button>
  );
}

function AddItemButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="btn btn-primary btn-sm"
    >
      {pending && <span className="loading loading-spinner loading-xs" />}
      Add
    </button>
  );
}

function PlaceOrderButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="btn btn-primary mt-4 w-full"
    >
      {pending && <span className="loading loading-spinner loading-sm" />}
      {pending ? "Placing" : "Place Order"}
    </button>
  );
}

function PayCashButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="btn btn-success w-full"
    >
      {pending && <span className="loading loading-spinner loading-sm" />}
      {pending ? "Paying" : "Pay Cash"}
    </button>
  );
}

function currency(symbol: string, value: string | number) {
  return `${symbol}${Number(value).toFixed(2)}`;
}

export default function StaffOrderClient({
  order,
  categories,
  currencySymbol,
}: Props) {
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState(
    categories[0]?.id ?? 0,
  );
  const isPaid = order.paymentStatus === "PAID";
  const activeCategory = useMemo(
    () =>
      categories.find((category) => category.id === activeCategoryId) ??
      categories[0],
    [activeCategoryId, categories],
  );

  return (
    <div className="grid gap-4 p-3 lg:p-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-4">
        <div className="rounded-box bg-base-100 p-4 shadow-md md:p-6">
          <div className="text-sm opacity-70">Order</div>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold">{order.orderNumber}</h1>
              <div className="mt-2 flex flex-wrap gap-2">
                <div className="badge badge-soft badge-primary">
                  {order.table?.name}
                </div>
                <div className="badge badge-soft">
                  {order.customerCount} customers
                </div>
                <div className="badge badge-soft">{order.status}</div>
                <div
                  className={`badge badge-soft ${
                    isPaid ? "badge-success" : "badge-warning"
                  }`}
                >
                  {order.paymentStatus}
                </div>
              </div>
            </div>
            <div className="text-sm opacity-70">Staff: {order.staffName}</div>
          </div>
        </div>

        <div className="rounded-box bg-base-100 shadow-md">
          <div className="overflow-x-auto border-b border-base-content/10 p-3 md:p-4">
            <div className="tabs tabs-box w-max min-w-full md:w-auto md:min-w-0">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategoryId(category.id)}
                  className={`tab ${
                    activeCategory?.id === category.id ? "tab-active" : ""
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3 md:p-4">
            {activeCategory?.items.map((item) => {
              const addItemWithIds = addOrderItem.bind(null, order.id, item.id);

              return (
                <div
                  key={item.id}
                  className="rounded-box border border-base-content/10 p-3"
                >
                  <div className="flex gap-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-neutral text-neutral-content">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-xl">
                          {item.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{item.name}</div>
                      {item.description && (
                        <div className="line-clamp-2 text-sm opacity-60">
                          {item.description}
                        </div>
                      )}
                      <div className="mt-1 font-semibold">
                        {currency(currencySymbol, item.price)}
                      </div>
                    </div>
                  </div>
                  <form action={addItemWithIds} className="mt-3">
                    <AddItemButton disabled={isPaid} />
                  </form>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-box bg-base-100 p-4 shadow-md md:p-6">
        <h2 className="card-title mb-4">Current Order</h2>
        <div className="space-y-3">
          {order.items.length === 0 ? (
            <div className="rounded-box border border-dashed border-base-content/20 p-4 text-center text-base-content/60">
              Select menu items to add them here.
            </div>
          ) : (
            order.items.map((item) => {
              const decrementItem = changeOrderItemQuantity.bind(
                null,
                order.id,
                item.id,
                item.quantity - 1,
              );
              const incrementItem = changeOrderItemQuantity.bind(
                null,
                order.id,
                item.id,
                item.quantity + 1,
              );
              const removeItem = removeOrderItem.bind(null, order.id, item.id);

              return (
                <div
                  key={item.id}
                  className="rounded-box border border-base-content/10 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{item.itemName}</div>
                      <div className="text-sm opacity-60">
                        {currency(currencySymbol, item.unitPrice)} each
                      </div>
                    </div>
                    <div className="font-semibold">
                      {currency(currencySymbol, item.totalPrice)}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="join">
                      <form action={decrementItem}>
                        <SubmitIconButton
                          className="btn btn-sm join-item"
                          label="Decrease quantity"
                          disabled={isPaid}
                        >
                          <Minus size={16} />
                        </SubmitIconButton>
                      </form>
                      <div className="btn btn-sm join-item pointer-events-none">
                        {item.quantity}
                      </div>
                      <form action={incrementItem}>
                        <SubmitIconButton
                          className="btn btn-sm join-item"
                          label="Increase quantity"
                          disabled={isPaid}
                        >
                          <Plus size={16} />
                        </SubmitIconButton>
                      </form>
                    </div>
                    <form action={removeItem}>
                      <SubmitIconButton
                        className="btn btn-error btn-sm"
                        label="Remove item"
                        disabled={isPaid}
                      >
                        <Trash color="#fff" size={16} />
                      </SubmitIconButton>
                    </form>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="divider" />

        <div className="space-y-2 text-base">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{currency(currencySymbol, order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{currency(currencySymbol, order.tax)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>{currency(currencySymbol, order.total)}</span>
          </div>
        </div>

        {order.status === "PENDING" ? (
          <form action={placeOrder.bind(null, order.id)}>
            <PlaceOrderButton disabled={order.items.length === 0 || isPaid} />
          </form>
        ) : (
          <button type="button" disabled className="btn btn-primary mt-4 w-full">
            Order Placed
          </button>
        )}

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
          <button
            type="button"
            onClick={() => setSummaryOpen(true)}
            className="btn"
          >
            Summary
          </button>
          <form action={payCashOrder.bind(null, order.id)}>
            <PayCashButton disabled={order.items.length === 0 || isPaid} />
          </form>
        </div>

        {summaryOpen && (
          <dialog open className="modal">
            <div className="modal-box">
              <h3 className="font-bold text-lg">Order Summary</h3>
              <div className="mt-1 text-sm opacity-70">
                {order.orderNumber} - {order.table?.name} -{" "}
                {order.customerCount} customers
              </div>

              <div className="mt-5 space-y-3">
                {order.items.length === 0 ? (
                  <div className="rounded-box border border-dashed border-base-content/20 p-4 text-center text-base-content/60">
                    No items selected yet.
                  </div>
                ) : (
                  order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 border-b border-base-content/10 pb-3"
                    >
                      <div>
                        <div className="font-semibold">{item.itemName}</div>
                        <div className="text-sm opacity-60">
                          {item.quantity} x{" "}
                          {currency(currencySymbol, item.unitPrice)}
                        </div>
                      </div>
                      <div className="font-semibold">
                        {currency(currencySymbol, item.totalPrice)}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-5 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{currency(currencySymbol, order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{currency(currencySymbol, order.tax)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>{currency(currencySymbol, order.total)}</span>
                </div>
                <div className="flex justify-between text-sm opacity-70">
                  <span>Payment</span>
                  <span>{order.paymentStatus}</span>
                </div>
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  onClick={() => setSummaryOpen(false)}
                  className="btn"
                >
                  Close
                </button>
              </div>
            </div>
          </dialog>
        )}
      </div>
    </div>
  );
}
