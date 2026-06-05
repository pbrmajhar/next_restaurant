import ProductsClient from "@/components/products/ProductsClient";
import { getAppSettings, getProductAdminData } from "@/lib/db";

export default async function Products() {
  const [categories, settings] = await Promise.all([
    getProductAdminData(),
    getAppSettings(),
  ]);

  return (
    <ProductsClient
      categories={categories}
      currencySymbol={settings.currencySymbol}
    />
  );
}
