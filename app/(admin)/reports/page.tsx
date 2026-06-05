import ReportsView from "@/components/reports/ReportsView";
import { getAdminReportData, getAppSettings, type ReportPeriod } from "@/lib/db";

type ReportsPageProps = {
  searchParams: Promise<{
    from?: string | string[];
    period?: string | string[];
    to?: string | string[];
  }>;
};

function parsePeriod(value: string | string[] | undefined): ReportPeriod {
  const period = Array.isArray(value) ? value[0] : value;

  if (period === "custom") return period;
  if (period === "week" || period === "month") return period;

  return "day";
}

function parseDateParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = await searchParams;
  const [report, settings] = await Promise.all([
    getAdminReportData(parsePeriod(params.period), {
      from: parseDateParam(params.from),
      to: parseDateParam(params.to),
    }),
    getAppSettings(),
  ]);

  return <ReportsView report={report} currencySymbol={settings.currencySymbol} />;
}
