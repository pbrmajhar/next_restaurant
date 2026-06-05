"use server";

import { auth, signIn, signOut } from "@/auth";
import prisma from "@/lib/prisma";
import { createUserSchema, updateUserSchema } from "@/lib/zod";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import fs from "fs/promises";
import path from "path";
import { imageUploader } from "@/lib/utily";

type CreateUserState = {
  errors?: Record<string, string[]>;
  values?: {
    id?: FormDataEntryValue | null;
    name: FormDataEntryValue | null;
    email: FormDataEntryValue | null;
    role: FormDataEntryValue | null;
    photo: FormDataEntryValue | null;
  };
  success?: boolean;
};

type LoginState = {
  errors?: {
    email?: string[];
    password?: string[];
  };
  message?: string;
};

async function removeUploadedImage(image: string | null | undefined) {
  if (image?.startsWith("/uploads/")) {
    await fs.rm(path.join(process.cwd(), "public", image), {
      force: true,
    });
  }
}

export async function loginAction(
  prevState: LoginState | undefined,
  formData: FormData,
) {
  void prevState;

  try {
    await signIn("credentials", {
      ...Object.fromEntries(formData),
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        message: "Invalid email or password",
      };
    }

    throw error;
  }
}

export async function logoutAction() {
  await signOut({
    redirectTo: "/login",
  });
}

export async function createUser(
  prevState: CreateUserState | undefined,
  formData: FormData,
) {
  void prevState;

  try {
    const validated = createUserSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      role: formData.get("role"),
      image: formData.get("photo"),
    });
    if (!validated.success) {
      return {
        errors: validated.error.flatten().fieldErrors,
        values: {
          name: formData.get("name"),
          email: formData.get("email"),
          role: formData.get("role"),
          photo: formData.get("photo"),
        },
      };
    }
    const photo = formData.get("photo");
    const imgPath = photo instanceof File ? await imageUploader(photo) : null;
    const { name, email, password, role } = validated.data;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        image: imgPath,
      },
    });
    console.log("user", user);
    revalidatePath("/users");
    return {
      success: true,
    };
  } catch (error) {
    console.log("error from auth action file", error);
  }
}

export async function updateUser(
  prevState: CreateUserState | undefined,
  formData: FormData,
) {
  void prevState;

  try {
    const validated = updateUserSchema.safeParse({
      id: formData.get("id"),
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      role: formData.get("role"),
      image: formData.get("photo"),
    });

    if (!validated.success) {
      return {
        errors: validated.error.flatten().fieldErrors,
        values: {
          id: formData.get("id"),
          name: formData.get("name"),
          email: formData.get("email"),
          role: formData.get("role"),
          photo: formData.get("photo"),
        },
      };
    }

    const { id, name, email, password, role } = validated.data;
    const photo = formData.get("photo");
    const existingUser = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        image: true,
      },
    });

    if (!existingUser) {
      return {
        errors: {
          id: ["User not found"],
        },
        values: {
          id: formData.get("id"),
          name: formData.get("name"),
          email: formData.get("email"),
          role: formData.get("role"),
          photo: formData.get("photo"),
        },
      };
    }

    const imgPath =
      photo instanceof File && photo.size > 0
        ? await imageUploader(photo)
        : undefined;
    const hashedPassword = password
      ? await bcrypt.hash(password, 10)
      : undefined;

    await prisma.user.update({
      where: {
        id,
      },
      data: {
        name,
        email,
        role,
        ...(hashedPassword ? { password: hashedPassword } : {}),
        ...(imgPath ? { image: imgPath } : {}),
      },
    });

    if (imgPath) {
      await removeUploadedImage(existingUser.image);
    }

    revalidatePath("/users");
    return {
      success: true,
    };
  } catch (error) {
    console.log("error from update user action", error);
  }
}

export async function deleteUser(userId: number) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return;
    }

    const currentUser = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        email: true,
        role: true,
      },
    });

    if (!currentUser || currentUser.role !== "ADMIN") {
      return;
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        email: true,
        image: true,
        role: true,
      },
    });

    if (!user) {
      return;
    }

    if (user.role === "ADMIN") {
      const otherAdminCount = await prisma.user.count({
        where: {
          role: "ADMIN",
          NOT: {
            id: userId,
          },
        },
      });

      if (otherAdminCount === 0) {
        return;
      }
    }

    if (user.email === currentUser.email) {
      const otherAdminCount = await prisma.user.count({
        where: {
          role: "ADMIN",
          NOT: {
            email: currentUser.email,
          },
        },
      });

      if (otherAdminCount === 0) {
        return;
      }
    }

    await prisma.post.deleteMany({
      where: {
        authorId: userId,
      },
    });

    await prisma.user.delete({
      where: {
        id: userId,
      },
    });

    await removeUploadedImage(user.image);

    revalidatePath("/users");
  } catch (error) {
    console.log("error from delete user action", error);
  }
}
