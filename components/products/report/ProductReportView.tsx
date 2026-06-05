import Link from "next/link";
import {
  ArrowLeft,
  CircleDollarSign,
  ClipboardList,
  PackageCheck,
  ReceiptText,
} from "lucide-react";
import type { ProductReportData } from "@/lib/db";
import Image from "next/image";

type Props = {
  report: NonNullable<ProductReportData>;
  currencySymbol: string;
};

function currency(symbol: string, value: number | string) {
  return `${symbol}${Number(value).toFixed(2)}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusBadge(status: string) {
  if (status === "PAID" || status === "SERVED") return "badge-success";
  if (status === "UNPAID" || status === "PENDING") return "badge-warning";
  if (status === "CANCELLED" || status === "REFUNDED") return "badge-error";
  return "badge-info";
}

export default function ProductReportView({ report, currencySymbol }: Props) {
  const { product, summary } = report;
  const stats = [
    {
      label: "Total Revenue",
      value: currency(currencySymbol, summary.totalRevenue),
      hint: `${currency(currencySymbol, summary.paidRevenue)} paid`,
      icon: CircleDollarSign,
      tone: "text-success",
    },
    {
      label: "Quantity Sold",
      value: summary.quantitySold,
      hint: `${summary.orderCount} orders`,
      icon: PackageCheck,
      tone: "text-primary",
    },
    {
      label: "Pending Revenue",
      value: currency(currencySymbol, summary.unpaidRevenue),
      hint: "Unpaid order items",
      icon: ReceiptText,
      tone: "text-warning",
    },
    {
      label: "Average Item",
      value: currency(currencySymbol, summary.averageItemRevenue),
      hint: "Revenue per item",
      icon: ClipboardList,
      tone: "text-info",
    },
  ];

  return (
    <main className="w-full p-3 lg:p-4">
      <div className="mb-4 rounded-box bg-base-100 p-4 shadow-md">
        <Link href="/products" className="btn btn-ghost btn-sm mb-4">
          <ArrowLeft size={18} />
          Products
        </Link>

        <div className="grid gap-4 md:grid-cols-[96px_minmax(0,1fr)_auto] md:items-center">
          <div className="avatar">
            <div className="h-24 w-24 rounded-box bg-base-200">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  width={96}
                  height={96}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-3xl font-bold">
                  {product.name.charAt(0)}
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{product.name}</h1>
              <span className="badge badge-soft badge-info">
                {product.categoryName}
              </span>
              <span
                className={`badge badge-soft ${
                  product.isAvailable ? "badge-success" : "badge-error"
                }`}
              >
                {product.isAvailable ? "Available" : "Hidden"}
              </span>
            </div>
            {product.description && (
              <p className="mt-1 max-w-3xl text-sm opacity-70">
                {product.description}
              </p>
            )}
          </div>

          <div className="rounded-box bg-base-200 p-4 md:text-right">
            <p className="text-sm opacity-60">Menu price</p>
            <p className="text-2xl font-bold">
              {currency(currencySymbol, product.price)}
            </p>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className="rounded-box bg-base-100 p-4 shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium opacity-60">{label}</p>
                <p className="mt-1 text-2xl font-bold">{value}</p>
                <p className="mt-1 text-sm opacity-60">{hint}</p>
              </div>
              <div className={`rounded-box bg-base-200 p-3 ${tone}`}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-4 rounded-box bg-base-100 p-4 shadow-md">
        <h2 className="mb-3 text-lg font-semibold">Recent Product Orders</h2>
        <div className="overflow-x-auto">
          <table className="table table-sm w-full md:table-md">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Table</th>
                <th>Staff</th>
                <th>Qty</th>
                <th>Payment</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {report.recentOrderItems.length ? (
                report.recentOrderItems.map((item) => (
                  <tr key={item.id}>
                    <td className="font-medium">{item.order.orderNumber}</td>
                    <td>{formatDate(item.order.createdAt)}</td>
                    <td>{item.order.tableName}</td>
                    <td>{item.order.staffName}</td>
                    <td>{item.quantity}</td>
                    <td>
                      <span
                        className={`badge badge-soft ${statusBadge(
                          item.order.paymentStatus,
                        )}`}
                      >
                        {item.order.paymentStatus}
                      </span>
                    </td>
                    <td>{currency(currencySymbol, item.totalPrice)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center opacity-70">
                    This product has no order history yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
