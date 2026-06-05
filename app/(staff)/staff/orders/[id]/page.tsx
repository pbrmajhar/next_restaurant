import StaffOrderClient from "@/components/staff/StaffOrderClient";
import { getAppSettings, getStaffOrderData } from "@/lib/db";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function StaffOrder({ params }: Props) {
  const { id } = await params;
  const [{ order, categories }, settings] = await Promise.all([
    getStaffOrderData(Number(id)),
    getAppSettings(),
  ]);

  if (!order) {
    notFound();
  }

  return (
    <StaffOrderClient
      order={order}
      categories={categories}
      currencySymbol={settings.currencySymbol}
    />
  );
}
