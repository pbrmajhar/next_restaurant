CREATE TABLE "AppSetting" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "restaurantName" TEXT NOT NULL DEFAULT 'Restaurant',
    "currencySymbol" TEXT NOT NULL DEFAULT '$',
    "currencyCode" TEXT NOT NULL DEFAULT 'USD',
    "taxRate" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("id")
);

INSERT INTO "AppSetting" ("id", "restaurantName", "currencySymbol", "currencyCode", "taxRate", "updatedAt")
VALUES ('main', 'Restaurant', '$', 'USD', 0, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
