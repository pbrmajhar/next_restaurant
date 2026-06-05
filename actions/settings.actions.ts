"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { appSettingsSchema } from "@/lib/zod";
import { revalidatePath } from "next/cache";

export type SettingsState = {
  errors?: Record<string, string[]>;
  values?: {
    restaurantName?: FormDataEntryValue | null;
    currencySymbol?: FormDataEntryValue | null;
    currencyCode?: FormDataEntryValue | null;
    taxRate?: FormDataEntryValue | null;
  };
  success?: boolean;
  message?: string;
};

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.email) return false;

  const user = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
    select: {
      role: true,
    },
  });

  return user?.role === "ADMIN";
}

export async function updateAppSettings(
  prevState: SettingsState | undefined,
  formData: FormData,
): Promise<SettingsState> {
  void prevState;

  if (!(await requireAdmin())) {
    return {
      message: "Only admins can update settings",
    };
  }

  const validated = appSettingsSchema.safeParse({
    restaurantName: formData.get("restaurantName"),
    currencySymbol: formData.get("currencySymbol"),
    currencyCode: formData.get("currencyCode"),
    taxRate: formData.get("taxRate"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: {
        restaurantName: formData.get("restaurantName"),
        currencySymbol: formData.get("currencySymbol"),
        currencyCode: formData.get("currencyCode"),
        taxRate: formData.get("taxRate"),
      },
    };
  }

  await prisma.appSetting.upsert({
    where: {
      id: "main",
    },
    update: validated.data,
    create: {
      id: "main",
      ...validated.data,
    },
  });

  revalidatePath("/settings");
  revalidatePath("/products");
  revalidatePath("/reports");
  revalidatePath("/staff/tables");
  revalidatePath("/staff/orders", "layout");

  return {
    success: true,
    message: "Settings saved",
  };
}
