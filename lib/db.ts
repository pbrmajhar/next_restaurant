import prisma from "./prisma";
import bcrypt from "bcryptjs";
import { productCategoryNames } from "./zod";

export type ReportPeriod = "day" | "week" | "month" | "custom";

export const defaultAppSettings = {
  restaurantName: "Restaurant",
  currencySymbol: "$",
  currencyCode: "USD",
  taxRate: "0",
};

type ReportRangeOptions = {
  from?: string;
  to?: string;
};

function toDateInputValue(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseDateInput(value: string | undefined, boundary: "start" | "end") {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }

  if (boundary === "start") {
    date.setHours(0, 0, 0, 0);
  } else {
    date.setHours(23, 59, 59, 999);
  }

  return date;
}

function getReportRange(period: ReportPeriod, options: ReportRangeOptions = {}) {
  const customStart = parseDateInput(options.from, "start");
  const customEnd = parseDateInput(options.to, "end");

  if (period === "custom" && customStart && customEnd) {
    const start = customStart <= customEnd ? customStart : customEnd;
    const end = customStart <= customEnd ? customEnd : customStart;

    return {
      start,
      end,
      fromDate: toDateInputValue(start),
      toDate: toDateInputValue(end),
      period: "custom" as const,
    };
  }

  const now = new Date();
  const start = new Date(now);

  if (period === "day") {
    start.setHours(0, 0, 0, 0);
  }

  if (period === "week") {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
  }

  if (period === "month") {
    start.setHours(0, 0, 0, 0);
    start.setDate(1);
  }

  return {
    start,
    end: now,
    fromDate: toDateInputValue(start),
    toDate: toDateInputValue(now),
    period,
  };
}

function formatDateLabel(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function money(value: number) {
  return Number(value.toFixed(2));
}

export async function getUserFromDb(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) return null;

  const isValid =
    (await bcrypt.compare(password, user.password)) || user.password === password;

  if (!isValid) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function getAllUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
    },
  });
}

export async function getAppSettings() {
  const settings = await prisma.appSetting.upsert({
    where: {
      id: "main",
    },
    update: {},
    create: defaultAppSettings,
    select: {
      restaurantName: true,
      currencySymbol: true,
      currencyCode: true,
      taxRate: true,
    },
  });

  return {
    ...settings,
    taxRate: settings.taxRate.toString(),
  };
}

export async function getAllRestaurantTables() {
  return prisma.restaurantTable.findMany({
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      seats: true,
      status: true,
      _count: {
        select: {
          orders: true,
        },
      },
    },
  });
}

export async function getStaffRestaurantTables() {
  const tables = await prisma.restaurantTable.findMany({
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      seats: true,
      status: true,
      orders: {
        where: {
          status: {
            in: ["PENDING", "PREPARING", "READY"],
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          id: true,
          orderNumber: true,
          customerCount: true,
          paymentStatus: true,
          total: true,
          items: {
            select: {
              quantity: true,
            },
          },
        },
      },
    },
  });

  return tables.map((table) => ({
    id: table.id,
    name: table.name,
    seats: table.seats,
    status: table.status,
    activeOrderId: table.orders[0]?.id ?? null,
    activeOrder: table.orders[0]
      ? {
          id: table.orders[0].id,
          orderNumber: table.orders[0].orderNumber,
          customerCount: table.orders[0].customerCount,
          paymentStatus: table.orders[0].paymentStatus,
          total: table.orders[0].total.toString(),
          itemCount: table.orders[0].items.reduce(
            (sum, item) => sum + item.quantity,
            0,
          ),
        }
      : null,
  }));
}

export async function getOrderSummary(orderId: number) {
  return prisma.order.findUnique({
    where: {
      id: orderId,
    },
    select: {
      id: true,
      orderNumber: true,
      customerCount: true,
      status: true,
      table: {
        select: {
          name: true,
        },
      },
      staffName: true,
      createdAt: true,
    },
  });
}

export async function getStaffOrderData(orderId: number) {
  await ensureDefaultMenuCategories();

  const [order, categories] = await Promise.all([
    prisma.order.findUnique({
      where: {
        id: orderId,
      },
      select: {
        id: true,
        orderNumber: true,
        customerCount: true,
        status: true,
        paymentStatus: true,
        subtotal: true,
        tax: true,
        total: true,
        table: {
          select: {
            name: true,
          },
        },
        staffName: true,
        items: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            id: true,
            itemName: true,
            quantity: true,
            unitPrice: true,
            totalPrice: true,
          },
        },
      },
    }),
    prisma.menuCategory.findMany({
      where: {
        name: {
          in: [...productCategoryNames],
        },
      },
      orderBy: {
        sortOrder: "asc",
      },
      select: {
        id: true,
        name: true,
        items: {
          where: {
            isAvailable: true,
          },
          orderBy: {
            name: "asc",
          },
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            image: true,
            categoryId: true,
          },
        },
      },
    }),
  ]);

  return {
    order: order
      ? {
          ...order,
          subtotal: order.subtotal.toString(),
          tax: order.tax.toString(),
          total: order.total.toString(),
          items: order.items.map((item) => ({
            ...item,
            unitPrice: item.unitPrice.toString(),
            totalPrice: item.totalPrice.toString(),
          })),
        }
      : null,
    categories: categories.map((category) => ({
      ...category,
      items: category.items.map((item) => ({
        ...item,
        price: item.price.toString(),
      })),
    })),
  };
}

export async function ensureDefaultMenuCategories() {
  await Promise.all(
    productCategoryNames.map((name, index) =>
      prisma.menuCategory.upsert({
        where: {
          name,
        },
        update: {
          isActive: true,
          sortOrder: index,
        },
        create: {
          name,
          sortOrder: index,
        },
      }),
    ),
  );
}

export async function getProductAdminData() {
  await ensureDefaultMenuCategories();

  const categories = await prisma.menuCategory.findMany({
    where: {
      name: {
        in: [...productCategoryNames],
      },
    },
    orderBy: {
      sortOrder: "asc",
    },
    include: {
      items: {
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          image: true,
          isAvailable: true,
          categoryId: true,
          _count: {
            select: {
              orderItems: true,
            },
          },
        },
      },
    },
  });

  return categories.map((category) => ({
    ...category,
    items: category.items.map((item) => ({
      ...item,
      price: item.price.toString(),
    })),
  }));
}

export async function getProductReportData(productId: number) {
  const product = await prisma.menuItem.findUnique({
    where: {
      id: productId,
    },
    select: {
      id: true,
      name: true,
      description: true,
      image: true,
      isAvailable: true,
      price: true,
      category: {
        select: {
          name: true,
        },
      },
      orderItems: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          quantity: true,
          unitPrice: true,
          totalPrice: true,
          createdAt: true,
          order: {
            select: {
              id: true,
              orderNumber: true,
              status: true,
              paymentStatus: true,
              table: {
                select: {
                  name: true,
                },
              },
              staffName: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });

  if (!product) return null;

  const quantitySold = product.orderItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const totalRevenue = product.orderItems.reduce(
    (sum, item) => sum + Number(item.totalPrice),
    0,
  );
  const paidRevenue = product.orderItems
    .filter((item) => item.order.paymentStatus === "PAID")
    .reduce((sum, item) => sum + Number(item.totalPrice), 0);
  const unpaidRevenue = product.orderItems
    .filter((item) => item.order.paymentStatus === "UNPAID")
    .reduce((sum, item) => sum + Number(item.totalPrice), 0);
  const orderIds = new Set(product.orderItems.map((item) => item.order.id));

  const recentOrderItems = product.orderItems.slice(0, 12).map((item) => ({
    id: item.id,
    quantity: item.quantity,
    unitPrice: item.unitPrice.toString(),
    totalPrice: item.totalPrice.toString(),
    createdAt: item.createdAt.toISOString(),
    order: {
      id: item.order.id,
      orderNumber: item.order.orderNumber,
      status: item.order.status,
      paymentStatus: item.order.paymentStatus,
      tableName: item.order.table?.name ?? "No table",
      staffName: item.order.staffName ?? "Unknown",
      createdAt: item.order.createdAt.toISOString(),
    },
  }));

  return {
    product: {
      id: product.id,
      name: product.name,
      description: product.description,
      image: product.image,
      isAvailable: product.isAvailable,
      price: product.price.toString(),
      categoryName: product.category.name,
    },
    summary: {
      quantitySold,
      orderCount: orderIds.size,
      totalRevenue: money(totalRevenue),
      paidRevenue: money(paidRevenue),
      unpaidRevenue: money(unpaidRevenue),
      averageItemRevenue: quantitySold ? money(totalRevenue / quantitySold) : 0,
    },
    recentOrderItems,
  };
}

export type ProductReportData = Awaited<ReturnType<typeof getProductReportData>>;

export async function getAdminReportData(
  period: ReportPeriod = "day",
  options: ReportRangeOptions = {},
) {
  const safePeriod: ReportPeriod = ["day", "week", "month", "custom"].includes(
    period,
  )
    ? period
    : "day";
  const { start, end, fromDate, toDate, period: activePeriod } = getReportRange(
    safePeriod,
    options,
  );

  const [orders, productCount, availableProductCount, tableCount] =
    await Promise.all([
      prisma.order.findMany({
        where: {
          createdAt: {
            gte: start,
            lte: end,
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          paymentStatus: true,
          customerCount: true,
          subtotal: true,
          tax: true,
          total: true,
          createdAt: true,
          table: {
            select: {
              name: true,
            },
          },
          staffName: true,
          items: {
            select: {
              itemName: true,
              quantity: true,
              totalPrice: true,
              menuItem: {
                select: {
                  category: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.menuItem.count(),
      prisma.menuItem.count({
        where: {
          isAvailable: true,
        },
      }),
      prisma.restaurantTable.count(),
    ]);

  const paidOrders = orders.filter((order) => order.paymentStatus === "PAID");
  const unpaidOrders = orders.filter((order) => order.paymentStatus === "UNPAID");
  const totalSales = paidOrders.reduce(
    (sum, order) => sum + Number(order.total),
    0,
  );
  const pendingSales = unpaidOrders.reduce(
    (sum, order) => sum + Number(order.total),
    0,
  );
  const totalCustomers = orders.reduce(
    (sum, order) => sum + order.customerCount,
    0,
  );

  const productMap = new Map<
    string,
    {
      name: string;
      quantity: number;
      revenue: number;
    }
  >();
  const categoryMap = new Map<
    string,
    {
      name: string;
      quantity: number;
      revenue: number;
    }
  >();

  for (const order of orders) {
    for (const item of order.items) {
      const revenue = Number(item.totalPrice);
      const product = productMap.get(item.itemName) ?? {
        name: item.itemName,
        quantity: 0,
        revenue: 0,
      };
      product.quantity += item.quantity;
      product.revenue += revenue;
      productMap.set(item.itemName, product);

      const categoryName = item.menuItem?.category.name ?? "Other";
      const category = categoryMap.get(categoryName) ?? {
        name: categoryName,
        quantity: 0,
        revenue: 0,
      };
      category.quantity += item.quantity;
      category.revenue += revenue;
      categoryMap.set(categoryName, category);
    }
  }

  const topProducts = [...productMap.values()]
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
    .slice(0, 5)
    .map((product) => ({
      ...product,
      revenue: money(product.revenue),
    }));

  const categorySummary = [...categoryMap.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .map((category) => ({
      ...category,
      revenue: money(category.revenue),
    }));

  return {
    period: activePeriod,
    fromDate,
    toDate,
    rangeLabel: `${formatDateLabel(start)} - ${formatDateLabel(end)}`,
    summary: {
      totalSales: money(totalSales),
      pendingSales: money(pendingSales),
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      unpaidOrders: unpaidOrders.length,
      totalCustomers,
      itemsSold: [...productMap.values()].reduce(
        (sum, product) => sum + product.quantity,
        0,
      ),
      averageOrder: orders.length ? money(totalSales / paidOrders.length || 0) : 0,
      productCount,
      availableProductCount,
      tableCount,
    },
    topProducts,
    categorySummary,
    recentOrders: orders.slice(0, 10).map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      customerCount: order.customerCount,
      total: order.total.toString(),
      tableName: order.table?.name ?? "No table",
      staffName: order.staffName ?? "Unknown",
      createdAt: order.createdAt.toISOString(),
    })),
  };
}

export type AdminReportData = Awaited<ReturnType<typeof getAdminReportData>>;

export async function createUserInDb(
  name: string,
  email: string,
  password: string,
) {
  const hashedPassword = await saltAndHashPassword(password);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });
  return user;
}

export async function saltAndHashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  return hash;
}
