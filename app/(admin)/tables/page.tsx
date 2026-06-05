import RestaurantTablesClient from "@/components/tables/RestaurantTablesClient";
import { getAllRestaurantTables } from "@/lib/db";

export default async function Tables() {
  const tables = await getAllRestaurantTables();

  return <RestaurantTablesClient tables={tables} />;
}
