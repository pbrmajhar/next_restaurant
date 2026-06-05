import { email, z } from "zod";

export const roleValues = [
  "ADMIN",
  "USER",
  "EDITOR",
  "STAFF",
  "KITCHEN",
] as const;
export const tableStatusValues = [
  "AVAILABLE",
  "OCCUPIED",
  "RESERVED",
  "CLEANING",
] as const;
export const productCategoryNames = ["Foods", "Drinks"] as const;

export const signInSchema = z.object({
  email: email("invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

export const createUserSchema = z.object({
  name: z.string().min(3, "Name is required"),

  email: z.email("Invalid email address"),

  password: z.string().min(6, "Password must be at least 8 characters"),

  role: z.enum(roleValues, {
    error: "Please select a valid role",
  }),
  image: z
    .instanceof(File)
    .optional()
    .refine(
      (file) => !file || file.size === 0 || file.type.startsWith("image/"),
      {
        message: "File must be an image",
      },
    )
    .refine((file) => !file || file.size <= 2 * 1024 * 1024, {
      message: "Image must be less than 2MB",
    }),
});

export const updateUserSchema = createUserSchema.extend({
  id: z.coerce.number().int().positive("Invalid user"),
  password: z
    .string()
    .optional()
    .refine((password) => !password || password.length >= 6, {
      message: "Password must be at least 6 characters",
    }),
});

export const tableSchema = z.object({
  name: z.string().min(1, "Table name is required"),
  seats: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce
      .number()
      .int("Seats must be a whole number")
      .positive("Seats must be greater than 0")
      .optional(),
  ),
  status: z.enum(tableStatusValues, {
    error: "Please select a valid table status",
  }),
});

export const updateTableSchema = tableSchema.extend({
  id: z.coerce.number().int().positive("Invalid table"),
});

export const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.coerce.number().positive("Price must be greater than 0"),
  categoryId: z.coerce.number().int().positive("Please select a category"),
  isAvailable: z.preprocess((value) => value === "on", z.boolean()),
  image: z
    .instanceof(File)
    .optional()
    .refine(
      (file) => !file || file.size === 0 || file.type.startsWith("image/"),
      {
        message: "File must be an image",
      },
    )
    .refine((file) => !file || file.size <= 2 * 1024 * 1024, {
      message: "Image must be less than 2MB",
    }),
});

export const updateProductSchema = productSchema.extend({
  id: z.coerce.number().int().positive("Invalid product"),
});

export const startTableOrderSchema = z.object({
  tableId: z.coerce.number().int().positive("Please select a table"),
  customerCount: z.coerce
    .number()
    .int("Customer count must be a whole number")
    .positive("Customer count must be greater than 0"),
});

export const appSettingsSchema = z.object({
  restaurantName: z.string().min(1, "Restaurant name is required"),
  currencySymbol: z
    .string()
    .min(1, "Currency symbol is required")
    .max(4, "Currency symbol is too long"),
  currencyCode: z
    .string()
    .min(3, "Currency code is required")
    .max(3, "Use a 3 letter currency code")
    .transform((value) => value.toUpperCase()),
  taxRate: z.coerce
    .number()
    .min(0, "Tax rate cannot be negative")
    .max(100, "Tax rate cannot be more than 100"),
});

export type CreateUserSchema = z.infer<typeof createUserSchema>;
