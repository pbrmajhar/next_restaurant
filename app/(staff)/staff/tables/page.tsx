import StaffTablesClient from "@/components/staff/StaffTablesClient";
import { getAppSettings, getStaffRestaurantTables } from "@/lib/db";

export default async function StaffTables() {
  const [tables, settings] = await Promise.all([
    getStaffRestaurantTables(),
    getAppSettings(),
  ]);

  return (
    <StaffTablesClient
      tables={tables}
      currencySymbol={settings.currencySymbol}
    />
  );
}
