import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { getUserFromDb } from "./lib/db";
import { signInSchema } from "./lib/zod";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        const validated = await signInSchema.safeParseAsync(credentials);

        if (!validated.success) {
          console.log("Zod Error:", validated.error.flatten());
          return null;
        }
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        try {
          const { email, password } =
            await signInSchema.parseAsync(credentials);
          console.log(email, password);
          const user = await getUserFromDb(email as string, password as string);
          if (!user) {
            return null;
          }
          return {
            id: String(user.id), // IMPORTANT
            name: user.name ?? undefined,
            email: user.email,
            role: user.role,
          };
        } catch (error) {
          console.log(error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
      }

      return session;
    },
  },
});
