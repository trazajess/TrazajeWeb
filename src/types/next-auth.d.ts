import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: string;
      isActive: boolean;
      emailVerified: boolean;
    };
  }

  interface User {
    id: string;
    role: string;
    isActive: boolean;
    emailVerified?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    isActive?: boolean;
    emailVerified?: boolean;
  }
}
