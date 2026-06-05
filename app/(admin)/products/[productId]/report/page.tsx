import ProductReportView from "@/components/products/report/ProductReportView";
import { getAppSettings, getProductReportData } from "@/lib/db";
import { notFound } from "next/navigation";

type ProductReportPageProps = {
  params: Promise<{
    productId: string;
  }>;
};

export default async function ProductReportPage({
  params,
}: ProductReportPageProps) {
  const { productId } = await params;
  const id = Number(productId);

  if (!Number.isInteger(id)) {
    notFound();
  }

  const [report, settings] = await Promise.all([
    getProductReportData(id),
    getAppSettings(),
  ]);

  if (!report) {
    notFound();
  }

  return (
    <ProductReportView
      report={report}
      currencySymbol={settings.currencySymbol}
    />
  );
}
