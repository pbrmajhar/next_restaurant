import { auth } from "@/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role === "STAFF") {
    redirect("/staff/tables");
  }

  return (
    <div className="p-4">
      <div className="rounded-box bg-base-100 p-6 shadow-md">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="mt-2 text-base-content/70">
          Manage users, tables, products, orders, and reports from here.
        </p>
        <div className="mt-6">
          <Link href="/staff/tables" className="btn btn-primary">
            Take Order
          </Link>
        </div>
      </div>
    </div>
  );
}
