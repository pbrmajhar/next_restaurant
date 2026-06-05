import AppSettingsForm from "@/components/settings/AppSettingsForm";
import { getAppSettings } from "@/lib/db";
import { CircleDollarSign, Settings } from "lucide-react";

export default async function SettingsPage() {
  const settings = await getAppSettings();

  return (
    <main className="w-full p-3 lg:p-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,55%)_minmax(320px,45%)]">
        <section className="rounded-box bg-base-100 p-4 shadow-md md:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-box bg-base-200 p-3 text-primary">
              <Settings size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">App Settings</h1>
              <p className="text-sm opacity-70">
                Manage restaurant display settings and currency.
              </p>
            </div>
          </div>

          <AppSettingsForm settings={settings} />
        </section>

        <section className="rounded-box bg-base-100 p-4 shadow-md md:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-box bg-base-200 p-3 text-success">
              <CircleDollarSign size={26} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Current Format</h2>
              <p className="text-sm opacity-70">
                This is how prices will appear in the app.
              </p>
            </div>
          </div>

          <div className="rounded-box bg-base-200 p-5">
            <p className="text-sm opacity-60">Restaurant</p>
            <p className="text-2xl font-bold">{settings.restaurantName}</p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-box bg-base-100 p-4">
                <p className="text-sm opacity-60">Currency</p>
                <p className="text-xl font-semibold">
                  {settings.currencySymbol} {settings.currencyCode}
                </p>
              </div>
              <div className="rounded-box bg-base-100 p-4">
                <p className="text-sm opacity-60">Sample price</p>
                <p className="text-xl font-semibold">
                  {settings.currencySymbol}12.50
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
