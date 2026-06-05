import type { Metadata } from "next";
import "../globals.css";
import Navbar from "@/components/Navbar";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Next Auth Dashboard",
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  if (!session || new Date(session.expires) < new Date())
    return redirect("/login");

  if (session.user?.role === "STAFF") {
    redirect("/staff/tables");
  }

  return (
    <div>
      <Navbar />
      {children}
    </div>
  );
}
