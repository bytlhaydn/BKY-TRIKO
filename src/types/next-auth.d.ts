import type { DefaultSession } from "next-auth";
import type { Role } from "@/generated/prisma/enums";

// Auth.js oturum ve token tiplerini kendi alanlarımızla genişletiyoruz.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
  }
}

// JWT arayüzü @auth/core/jwt içinde tanımlı; next-auth/jwt onu yeniden dışa
// aktardığı için declaration merging asıl modüle yapılmalı.
declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}
