import { auth } from "@/auth";
import StaffNavbar from "@/components/StaffNavbar";
import { redirect } from "next/navigation";

export default async function StaffLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (!["ADMIN", "STAFF"].includes(session.user.role || "")) {
    redirect("/dashboard");
  }

  return (
    <div>
      <StaffNavbar isAdmin={session.user.role === "ADMIN"} />
      {children}
    </div>
  );
}
