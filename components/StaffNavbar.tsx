import { logoutAction } from "@/actions/auth.actions";
import { LayoutDashboard, LogOut, Table2 } from "lucide-react";
import Link from "next/link";

type Props = {
  isAdmin?: boolean;
};

export default function StaffNavbar({ isAdmin = false }: Props) {
  return (
    <div className="navbar mb-2 rounded-md bg-primary-content shadow-sm dark:bg-base-200">
      <div className="navbar-start">
        <Link href="/staff/tables" className="btn btn-ghost text-xl">
          Staff Orders
        </Link>
      </div>
      <div className="navbar-end gap-2">
        {isAdmin && (
          <Link href="/dashboard" className="btn btn-ghost">
            <LayoutDashboard size={18} />
            Admin
          </Link>
        )}
        <Link href="/staff/tables" className="btn btn-ghost">
          <Table2 size={18} />
          Tables
        </Link>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-ghost">
            <LogOut size={18} />
            Logout
          </button>
        </form>
      </div>
    </div>
  );
}
