import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { compare, hash } from "bcryptjs";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/auth-schemas";

const googleProviderEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);

function getFallbackName(name: string | null | undefined, email: string) {
  if (name?.trim()) {
    return name.trim();
  }

  const emailPrefix = email.split("@")[0]?.trim();
  return emailPrefix || "Usuario Google";
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    ...(googleProviderEnabled
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
    CredentialsProvider({
      name: "Credenciales",
      credentials: {
        email: {
          label: "Correo",
          type: "email",
        },
        password: {
          label: "Contrasena",
          type: "password",
        },
      },
      async authorize(credentials) {
        const parsedCredentials = loginSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const user = await prisma.users.findUnique({
          where: {
            email: parsedCredentials.data.email,
          },
          include: {
            roles: true,
          },
        });

        if (!user || !user.is_active) {
          return null;
        }

        const isValidPassword = await compare(
          parsedCredentials.data.password,
          user.password_hash,
        );

        if (!isValidPassword) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.full_name,
          role: user.roles.name,
          isActive: user.is_active,
          emailVerified: Boolean(user.email_verified_at),
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") {
        return true;
      }

      if (!user.email) {
        return false;
      }

      const normalizedEmail = user.email.toLowerCase();

      const existingUser = await prisma.users.findUnique({
        where: {
          email: normalizedEmail,
        },
        include: {
          roles: true,
        },
      });

      if (existingUser && !existingUser.is_active) {
        return false;
      }

      if (existingUser) {
        if (!existingUser.email_verified_at) {
          await prisma.users.update({
            where: {
              id: existingUser.id,
            },
            data: {
              email_verified_at: new Date(),
            },
          });
        }

        user.id = existingUser.id;
        user.name = existingUser.full_name;
        user.role = existingUser.roles.name;
        user.isActive = existingUser.is_active;
        user.emailVerified = true;

        return true;
      }

      const customerRole = await prisma.roles.findFirst({
        where: {
          name: "customer",
          is_active: true,
        },
      });

      if (!customerRole) {
        return false;
      }

      const generatedPasswordHash = await hash(
        randomBytes(32).toString("hex"),
        12,
      );

      const createdUser = await prisma.users.create({
        data: {
          role_id: customerRole.id,
          full_name: getFallbackName(user.name, normalizedEmail),
          email: normalizedEmail,
          password_hash: generatedPasswordHash,
          email_verified_at: new Date(),
          is_active: true,
        },
        include: {
          roles: true,
        },
      });

      user.id = createdUser.id;
      user.name = createdUser.full_name;
      user.role = createdUser.roles.name;
      user.isActive = createdUser.is_active;
      user.emailVerified = true;

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
        token.isActive = user.isActive;
        token.emailVerified = Boolean(user.emailVerified);
        return token;
      }

      if (token.email) {
        const existingUser = await prisma.users.findUnique({
          where: {
            email: token.email.toLowerCase(),
          },
          include: {
            roles: true,
          },
        });

        if (existingUser) {
          token.sub = existingUser.id;
          token.role = existingUser.roles.name;
          token.name = existingUser.full_name;
          token.isActive = existingUser.is_active;
          token.emailVerified = Boolean(existingUser.email_verified_at);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = typeof token.role === "string" ? token.role : "";
        session.user.isActive = Boolean(token.isActive);
        session.user.emailVerified = Boolean(token.emailVerified);
      }

      return session;
    },
  },
};

export function auth() {
  return getServerSession(authOptions);
}
