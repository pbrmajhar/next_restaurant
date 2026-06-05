import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const cachedPrisma = globalForPrisma.prisma;

function hasCurrentPrismaShape(prisma: PrismaClient | undefined) {
  if (!prisma || !("restaurantTable" in prisma) || !("appSetting" in prisma)) {
    return false;
  }

  const runtimeDataModel = (
    prisma as PrismaClient & {
      _runtimeDataModel?: {
        models?: {
          Order?: {
            fields?: Array<{ name: string }>;
          };
        };
      };
    }
  )._runtimeDataModel;

  return runtimeDataModel?.models?.Order?.fields?.some(
    (field) => field.name === "customerCount",
  );
}

const prisma =
  hasCurrentPrismaShape(cachedPrisma)
    ? cachedPrisma
    : new PrismaClient({
        adapter,
      });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
export default prisma;
