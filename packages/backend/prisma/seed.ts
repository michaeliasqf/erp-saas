import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

const prisma = new PrismaClient();

async function main() {
  const tenantId = uuid();
  const companyId = uuid();
  const passwordHash = await bcrypt.hash("Admin123!", 12);

  const existingTenant = await prisma.tenant.findUnique({ where: { slug: "default" } });
  if (existingTenant) {
    console.log("Seed data already exists, skipping...");
    return;
  }

  const tenant = await prisma.tenant.create({
    data: {
      id: tenantId,
      name: "Default Tenant",
      slug: "default",
      config: {},
    },
  });

  const company = await prisma.company.create({
    data: {
      id: companyId,
      tenantId: tenant.id,
      name: "Default Company",
      taxId: "00-00000000-0",
      email: "company@erp.com",
      isActive: true,
      config: {},
    },
  });

  await prisma.user.create({
    data: {
      id: uuid(),
      tenantId: tenant.id,
      companyId: company.id,
      email: "admin@erp.com",
      passwordHash,
      firstName: "Admin",
      lastName: "User",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  const categoryNames = [
    "Electrónicos", "Herramientas", "Oficina", "Ropa", "Alimentos",
  ];

  for (const name of categoryNames) {
    await prisma.category.create({
      data: {
        id: uuid(),
        tenantId: tenant.id,
        companyId: company.id,
        name,
      },
    });
  }

  console.log("Seed completed successfully!");
  console.log("  Tenant: default (slug)");
  console.log("  Admin: admin@erp.com / Admin123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
