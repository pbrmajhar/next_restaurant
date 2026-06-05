import Link from "next/link";
import {
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Package,
  ReceiptText,
  Table2,
  Users,
} from "lucide-react";
import type { AdminReportData, ReportPeriod } from "@/lib/db";

type Props = {
  report: AdminReportData;
  currencySymbol: string;
};

const periodLinks: {
  label: string;
  value: Exclude<ReportPeriod, "custom">;
}[] = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
];

function currency(symbol: string, value: number | string) {
  return `${symbol}${Number(value).toFixed(2)}`;
}

function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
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

export default function ReportsView({ report, currencySymbol }: Props) {
  const statCards = [
    {
      label: "Paid Sales",
      value: currency(currencySymbol, report.summary.totalSales),
      hint: `${report.summary.paidOrders} paid orders`,
      icon: CircleDollarSign,
      tone: "text-success",
    },
    {
      label: "Pending Sales",
      value: currency(currencySymbol, report.summary.pendingSales),
      hint: `${report.summary.unpaidOrders} unpaid orders`,
      icon: ReceiptText,
      tone: "text-warning",
    },
    {
      label: "Orders",
      value: report.summary.totalOrders,
      hint: `${report.summary.itemsSold} items sold`,
      icon: ClipboardList,
      tone: "text-info",
    },
    {
      label: "Customers",
      value: report.summary.totalCustomers,
      hint: `${currency(
        currencySymbol,
        report.summary.averageOrder,
      )} average paid order`,
      icon: Users,
      tone: "text-primary",
    },
    {
      label: "Products",
      value: report.summary.productCount,
      hint: `${report.summary.availableProductCount} available`,
      icon: Package,
      tone: "text-secondary",
    },
    {
      label: "Tables",
      value: report.summary.tableCount,
      hint: "Restaurant tables",
      icon: Table2,
      tone: "text-accent",
    },
  ];

  return (
    <main className="w-full p-3 lg:p-4">
      <div className="mb-4 grid gap-4 rounded-box bg-base-100 p-4 shadow-md xl:grid-cols-[minmax(220px,1fr)_auto] xl:items-end">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="flex items-center gap-2 text-sm opacity-70">
            <CalendarDays size={16} />
            {report.rangeLabel}
          </p>
        </div>

        <div className="grid w-full gap-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end xl:w-auto">
          <div className="grid gap-1">
            <span className="label-text text-xs">Range</span>
            <div className="join w-full lg:w-auto">
              {periodLinks.map((period) => (
                <Link
                  key={period.value}
                  href={`/reports?period=${period.value}`}
                  className={`btn join-item btn-sm flex-1 md:btn-md lg:flex-none ${
                    report.period === period.value ? "btn-primary" : "btn-ghost"
                  }`}
                >
                  {period.label}
                </Link>
              ))}
            </div>
          </div>

          <form
            action="/reports"
            className="grid grid-cols-1 items-end gap-2 sm:grid-cols-2 lg:grid-cols-[150px_150px_auto_auto]"
          >
            <input type="hidden" name="period" value="custom" />
            <label className="form-control">
              <span className="label-text text-xs">From</span>
              <input
                type="date"
                name="from"
                defaultValue={report.fromDate}
                className="input input-bordered input-sm w-full md:input-md"
                required
              />
            </label>
            <label className="form-control">
              <span className="label-text text-xs">To</span>
              <input
                type="date"
                name="to"
                defaultValue={report.toDate}
                className="input input-bordered input-sm w-full md:input-md"
                required
              />
            </label>
            <button
              type="submit"
              className={`btn btn-sm w-full md:btn-md ${
                report.period === "custom" ? "btn-primary" : "btn-outline"
              }`}
            >
              Apply
            </button>
            <Link
              href="/reports?period=day"
              className="btn btn-ghost btn-sm w-full md:btn-md"
            >
              Reset
            </Link>
          </form>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map(({ label, value, hint, icon: Icon, tone }) => (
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

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,40%)_minmax(0,60%)]">
        <div className="rounded-box bg-base-100 p-4 shadow-md">
          <h2 className="mb-3 text-lg font-semibold">Top Products</h2>
          <div className="space-y-3">
            {report.topProducts.length ? (
              report.topProducts.map((product, index) => (
                <div
                  key={product.name}
                  className="flex items-center justify-between gap-3 rounded-box bg-base-200 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {index + 1}. {product.name}
                    </p>
                    <p className="text-sm opacity-60">
                      {product.quantity} sold
                    </p>
                  </div>
                  <div className="font-semibold">
                    {currency(currencySymbol, product.revenue)}
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-box bg-base-200 p-4 text-sm opacity-70">
                No product sales in this period.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-box bg-base-100 p-4 shadow-md">
          <h2 className="mb-3 text-lg font-semibold">Category Summary</h2>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Items Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {report.categorySummary.length ? (
                  report.categorySummary.map((category) => (
                    <tr key={category.name}>
                      <td className="font-medium">{category.name}</td>
                      <td>{category.quantity}</td>
                      <td>{currency(currencySymbol, category.revenue)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-6 text-center opacity-70">
                      No category sales in this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-box bg-base-100 p-4 shadow-md">
        <h2 className="mb-3 text-lg font-semibold">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="table table-sm w-full md:table-md">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Table</th>
                <th>Staff</th>
                <th>Customers</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {report.recentOrders.length ? (
                report.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-medium">{order.orderNumber}</td>
                    <td>{formatOrderDate(order.createdAt)}</td>
                    <td>{order.tableName}</td>
                    <td>{order.staffName}</td>
                    <td>{order.customerCount}</td>
                    <td>
                      <span
                        className={`badge badge-soft ${statusBadge(
                          order.status,
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge badge-soft ${statusBadge(
                          order.paymentStatus,
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>{currency(currencySymbol, order.total)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center opacity-70">
                    No orders found for this period.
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
