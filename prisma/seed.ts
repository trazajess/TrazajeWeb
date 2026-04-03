import { config as loadEnv } from "dotenv";
import { hash } from "bcryptjs";

loadEnv({ path: ".env.local" });
loadEnv();

const TEMP_PASSWORD = "Trazaje2026!";

const testUsers = [
  {
    roleName: "admin",
    fullName: "Admin de Prueba",
    email: "admin.test@trazajeweb.com",
  },
  {
    roleName: "editor",
    fullName: "Editor de Prueba",
    email: "editor.test@trazajeweb.com",
  },
  {
    roleName: "customer",
    fullName: "Customer de Prueba",
    email: "customer.test@trazajeweb.com",
  },
] as const;

async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const passwordHash = await hash(TEMP_PASSWORD, 12);

  for (const testUser of testUsers) {
    const role = await prisma.roles.findFirst({
      where: {
        name: testUser.roleName,
        is_active: true,
      },
    });

    if (!role) {
      throw new Error(`No se encontro el rol activo "${testUser.roleName}".`);
    }

    await prisma.users.upsert({
      where: {
        email: testUser.email,
      },
      update: {
        full_name: testUser.fullName,
        role_id: role.id,
        password_hash: passwordHash,
        is_active: true,
        email_verified_at: new Date(),
      },
      create: {
        role_id: role.id,
        full_name: testUser.fullName,
        email: testUser.email,
        password_hash: passwordHash,
        is_active: true,
        email_verified_at: new Date(),
      },
    });
  }

  console.log("Seed completado.");
  console.log("Contrasena temporal para los 3 perfiles:", TEMP_PASSWORD);
  console.log("Usuarios:");

  for (const testUser of testUsers) {
    console.log(`- ${testUser.roleName}: ${testUser.email}`);
  }

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
