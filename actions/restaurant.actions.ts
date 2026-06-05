"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import {
  productSchema,
  startTableOrderSchema,
  tableSchema,
  updateProductSchema,
  updateTableSchema,
} from "@/lib/zod";
import { imageUploader } from "@/lib/utily";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import fs from "fs/promises";
import path from "path";

export type TableState = {
  errors?: Record<string, string[]>;
  values?: {
    id?: FormDataEntryValue | null;
    name?: FormDataEntryValue | null;
    seats?: FormDataEntryValue | null;
    status?: FormDataEntryValue | null;
  };
  success?: boolean;
  message?: string;
};

export type ProductState = {
  errors?: Record<string, string[]>;
  values?: {
    id?: FormDataEntryValue | null;
    name?: FormDataEntryValue | null;
    description?: FormDataEntryValue | null;
    price?: FormDataEntryValue | null;
    categoryId?: FormDataEntryValue | null;
    isAvailable?: FormDataEntryValue | null;
    photo?: FormDataEntryValue | null;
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

async function getOrderStaff() {
  const session = await auth();
  if (!session?.user?.email) return null;

  return prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}

function createOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();

  return `ORD-${datePart}-${randomPart}`;
}

async function removeUploadedImage(image: string | null | undefined) {
  if (image?.startsWith("/uploads/")) {
    await fs.rm(path.join(process.cwd(), "public", image), {
      force: true,
    });
  }
}

export async function createRestaurantTable(
  prevState: TableState | undefined,
  formData: FormData,
): Promise<TableState> {
  void prevState;

  if (!(await requireAdmin())) {
    return {
      message: "Only admins can manage restaurant tables",
    };
  }

  const validated = tableSchema.safeParse({
    name: formData.get("name"),
    seats: formData.get("seats"),
    status: formData.get("status"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: {
        name: formData.get("name"),
        seats: formData.get("seats"),
        status: formData.get("status"),
      },
    };
  }

  try {
    await prisma.restaurantTable.create({
      data: validated.data,
    });

    revalidatePath("/tables");
    return {
      success: true,
    };
  } catch (error) {
    console.log("error from create restaurant table action", error);
    return {
      message: "Could not create table. Make sure the name is unique.",
      values: {
        name: formData.get("name"),
        seats: formData.get("seats"),
        status: formData.get("status"),
      },
    };
  }
}

export async function updateRestaurantTable(
  prevState: TableState | undefined,
  formData: FormData,
): Promise<TableState> {
  void prevState;

  if (!(await requireAdmin())) {
    return {
      message: "Only admins can manage restaurant tables",
    };
  }

  const validated = updateTableSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    seats: formData.get("seats"),
    status: formData.get("status"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: {
        id: formData.get("id"),
        name: formData.get("name"),
        seats: formData.get("seats"),
        status: formData.get("status"),
      },
    };
  }

  const { id, ...data } = validated.data;

  try {
    await prisma.restaurantTable.update({
      where: {
        id,
      },
      data,
    });

    revalidatePath("/tables");
    return {
      success: true,
    };
  } catch (error) {
    console.log("error from update restaurant table action", error);
    return {
      message: "Could not update table. Make sure the name is unique.",
      values: {
        id: formData.get("id"),
        name: formData.get("name"),
        seats: formData.get("seats"),
        status: formData.get("status"),
      },
    };
  }
}

export async function deleteRestaurantTable(tableId: number) {
  if (!(await requireAdmin())) return;

  try {
    await prisma.restaurantTable.delete({
      where: {
        id: tableId,
      },
    });

    revalidatePath("/tables");
  } catch (error) {
    console.log("error from delete restaurant table action", error);
  }
}

export async function createProduct(
  prevState: ProductState | undefined,
  formData: FormData,
): Promise<ProductState> {
  void prevState;

  if (!(await requireAdmin())) {
    return {
      message: "Only admins can manage products",
    };
  }

  const validated = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
    isAvailable: formData.get("isAvailable"),
    image: formData.get("photo"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: {
        name: formData.get("name"),
        description: formData.get("description"),
        price: formData.get("price"),
        categoryId: formData.get("categoryId"),
        isAvailable: formData.get("isAvailable"),
        photo: formData.get("photo"),
      },
    };
  }

  try {
    const photo = formData.get("photo");
    const imagePath = photo instanceof File ? await imageUploader(photo) : null;
    const { name, description, price, categoryId, isAvailable } =
      validated.data;

    await prisma.menuItem.create({
      data: {
        name,
        description: description || null,
        price,
        categoryId,
        isAvailable,
        image: imagePath,
      },
    });

    revalidatePath("/products");
    return {
      success: true,
    };
  } catch (error) {
    console.log("error from create product action", error);
    return {
      message: "Could not create product",
      values: {
        name: formData.get("name"),
        description: formData.get("description"),
        price: formData.get("price"),
        categoryId: formData.get("categoryId"),
        isAvailable: formData.get("isAvailable"),
        photo: formData.get("photo"),
      },
    };
  }
}

export async function updateProduct(
  prevState: ProductState | undefined,
  formData: FormData,
): Promise<ProductState> {
  void prevState;

  if (!(await requireAdmin())) {
    return {
      message: "Only admins can manage products",
    };
  }

  const validated = updateProductSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
    isAvailable: formData.get("isAvailable"),
    image: formData.get("photo"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: {
        id: formData.get("id"),
        name: formData.get("name"),
        description: formData.get("description"),
        price: formData.get("price"),
        categoryId: formData.get("categoryId"),
        isAvailable: formData.get("isAvailable"),
        photo: formData.get("photo"),
      },
    };
  }

  try {
    const { id, name, description, price, categoryId, isAvailable } =
      validated.data;
    const photo = formData.get("photo");
    const existingProduct = await prisma.menuItem.findUnique({
      where: {
        id,
      },
      select: {
        image: true,
      },
    });

    if (!existingProduct) {
      return {
        message: "Product not found",
      };
    }

    const imagePath =
      photo instanceof File && photo.size > 0
        ? await imageUploader(photo)
        : undefined;

    await prisma.menuItem.update({
      where: {
        id,
      },
      data: {
        name,
        description: description || null,
        price,
        categoryId,
        isAvailable,
        ...(imagePath ? { image: imagePath } : {}),
      },
    });

    if (imagePath) {
      await removeUploadedImage(existingProduct.image);
    }

    revalidatePath("/products");
    return {
      success: true,
    };
  } catch (error) {
    console.log("error from update product action", error);
    return {
      message: "Could not update product",
      values: {
        id: formData.get("id"),
        name: formData.get("name"),
        description: formData.get("description"),
        price: formData.get("price"),
        categoryId: formData.get("categoryId"),
        isAvailable: formData.get("isAvailable"),
        photo: formData.get("photo"),
      },
    };
  }
}

export async function deleteProduct(productId: number) {
  if (!(await requireAdmin())) return;

  try {
    const product = await prisma.menuItem.findUnique({
      where: {
        id: productId,
      },
      select: {
        image: true,
      },
    });

    if (!product) return;

    await prisma.menuItem.delete({
      where: {
        id: productId,
      },
    });

    await removeUploadedImage(product.image);
    revalidatePath("/products");
  } catch (error) {
    console.log("error from delete product action", error);
  }
}

export async function startTableOrder(formData: FormData) {
  const staff = await getOrderStaff();

  if (!staff || !["ADMIN", "STAFF"].includes(staff.role)) {
    redirect("/login");
  }

  const validated = startTableOrderSchema.safeParse({
    tableId: formData.get("tableId"),
    customerCount: formData.get("customerCount"),
  });

  if (!validated.success) {
    redirect("/staff/tables");
  }

  const { tableId, customerCount } = validated.data;
  const order = await prisma.order.create({
    data: {
      orderNumber: createOrderNumber(),
      table: {
        connect: {
          id: tableId,
        },
      },
      staff: {
        connect: {
          id: staff.id,
        },
      },
      staffName: staff.name || staff.email,
      customerCount,
    },
    select: {
      id: true,
    },
  });

  await prisma.restaurantTable.update({
    where: {
      id: tableId,
    },
    data: {
      status: "OCCUPIED",
    },
  });

  revalidatePath("/staff/tables");
  redirect(`/staff/orders/${order.id}`);
}

async function recalculateOrderTotals(orderId: number) {
  const items = await prisma.orderItem.findMany({
    where: {
      orderId,
    },
    select: {
      totalPrice: true,
    },
  });
  const subtotal = items.reduce(
    (total, item) => total + Number(item.totalPrice),
    0,
  );
  const settings = await prisma.appSetting.findUnique({
    where: {
      id: "main",
    },
    select: {
      taxRate: true,
    },
  });
  const taxRate = Number(settings?.taxRate ?? 0);
  const tax = subtotal * (taxRate / 100);

  await prisma.order.update({
    where: {
      id: orderId,
    },
    data: {
      subtotal,
      tax,
      total: subtotal + tax,
    },
  });
}

export async function addOrderItem(orderId: number, menuItemId: number) {
  const staff = await getOrderStaff();
  if (!staff || !["ADMIN", "STAFF"].includes(staff.role)) {
    redirect("/login");
  }

  const menuItem = await prisma.menuItem.findUnique({
    where: {
      id: menuItemId,
    },
    select: {
      id: true,
      name: true,
      price: true,
      isAvailable: true,
    },
  });

  if (!menuItem?.isAvailable) {
    return;
  }

  const existingItem = await prisma.orderItem.findFirst({
    where: {
      orderId,
      menuItemId,
    },
    select: {
      id: true,
      quantity: true,
      unitPrice: true,
    },
  });

  if (existingItem) {
    const quantity = existingItem.quantity + 1;
    const unitPrice = Number(existingItem.unitPrice);

    await prisma.orderItem.update({
      where: {
        id: existingItem.id,
      },
      data: {
        quantity,
        totalPrice: unitPrice * quantity,
      },
    });
  } else {
    const unitPrice = Number(menuItem.price);

    await prisma.orderItem.create({
      data: {
        order: {
          connect: {
            id: orderId,
          },
        },
        menuItem: {
          connect: {
            id: menuItem.id,
          },
        },
        itemName: menuItem.name,
        quantity: 1,
        unitPrice,
        totalPrice: unitPrice,
      },
    });
  }

  await recalculateOrderTotals(orderId);
  revalidatePath(`/staff/orders/${orderId}`);
}

export async function changeOrderItemQuantity(
  orderId: number,
  orderItemId: number,
  quantity: number,
) {
  const staff = await getOrderStaff();
  if (!staff || !["ADMIN", "STAFF"].includes(staff.role)) {
    redirect("/login");
  }

  if (quantity <= 0) {
    await prisma.orderItem.delete({
      where: {
        id: orderItemId,
      },
    });
  } else {
    const item = await prisma.orderItem.findUnique({
      where: {
        id: orderItemId,
      },
      select: {
        unitPrice: true,
      },
    });

    if (!item) return;

    const unitPrice = Number(item.unitPrice);

    await prisma.orderItem.update({
      where: {
        id: orderItemId,
      },
      data: {
        quantity,
        totalPrice: unitPrice * quantity,
      },
    });
  }

  await recalculateOrderTotals(orderId);
  revalidatePath(`/staff/orders/${orderId}`);
}

export async function removeOrderItem(orderId: number, orderItemId: number) {
  const staff = await getOrderStaff();
  if (!staff || !["ADMIN", "STAFF"].includes(staff.role)) {
    redirect("/login");
  }

  await prisma.orderItem.delete({
    where: {
      id: orderItemId,
    },
  });

  await recalculateOrderTotals(orderId);
  revalidatePath(`/staff/orders/${orderId}`);
}

export async function placeOrder(orderId: number) {
  const staff = await getOrderStaff();
  if (!staff || !["ADMIN", "STAFF"].includes(staff.role)) {
    redirect("/login");
  }

  const itemCount = await prisma.orderItem.count({
    where: {
      orderId,
    },
  });

  if (itemCount === 0) {
    return;
  }

  await prisma.order.update({
    where: {
      id: orderId,
    },
    data: {
      status: "PREPARING",
    },
  });

  revalidatePath(`/staff/orders/${orderId}`);
  revalidatePath("/staff/tables");
}

export async function payCashOrder(orderId: number) {
  const staff = await getOrderStaff();
  if (!staff || !["ADMIN", "STAFF"].includes(staff.role)) {
    redirect("/login");
  }

  const order = await prisma.order.findUnique({
    where: {
      id: orderId,
    },
    select: {
      tableId: true,
      items: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!order || order.items.length === 0) {
    return;
  }

  await prisma.order.update({
    where: {
      id: orderId,
    },
    data: {
      paymentStatus: "PAID",
      status: "SERVED",
    },
  });

  if (order.tableId) {
    await prisma.restaurantTable.update({
      where: {
        id: order.tableId,
      },
      data: {
        status: "AVAILABLE",
      },
    });
  }

  revalidatePath(`/staff/orders/${orderId}`);
  revalidatePath("/staff/tables");
}
