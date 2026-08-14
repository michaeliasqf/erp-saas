import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

const prisma = new PrismaClient();

async function main() {
  const tenantId = uuid();
  const companyId = uuid();
  const passwordHash = await bcrypt.hash("Admin123!", 12);

  // El seed es idempotente: se puede ejecutar varias veces sin duplicar datos.
  const tenant = await prisma.tenant.upsert({
    where: { slug: "default" },
    update: {},
    create: {
      id: tenantId,
      name: "Default Tenant",
      slug: "default",
      config: {},
    },
  });

  let company = await prisma.company.findFirst({ where: { tenantId: tenant.id, taxId: "00-00000000-0" } });
  if (!company) company = await prisma.company.create({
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

  await prisma.user.upsert({
    where: { email: "admin@erp.com" },
    update: { passwordHash, isActive: true },
    create: {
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

  const categories = new Map<string, string>();
  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { tenantId_companyId_name: { tenantId: tenant.id, companyId: company.id, name } },
      update: {},
      create: {
        id: uuid(),
        tenantId: tenant.id,
        companyId: company.id,
        name,
      },
    });
    categories.set(name, category.id);
  }

  // Productos realistas para recorrer inventario, facturación y dashboard.
  const products = [
    { sku: "TEST-LAPTOP-01", name: "Notebook Empresarial 14\"", category: "Electrónicos", price: 6500000, cost: 5100000, stock: 12 },
    { sku: "TEST-MONITOR-01", name: "Monitor IPS 24\"", category: "Electrónicos", price: 1450000, cost: 1050000, stock: 20 },
    { sku: "TEST-DRILL-01", name: "Taladro Percutor 750W", category: "Herramientas", price: 890000, cost: 620000, stock: 15 },
    { sku: "TEST-CHAIR-01", name: "Silla Ergonómica Ejecutiva", category: "Oficina", price: 1800000, cost: 1250000, stock: 10 },
    { sku: "TEST-PAPER-01", name: "Resma Papel A4 75g", category: "Oficina", price: 42000, cost: 30000, stock: 100 },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { tenantId_companyId_sku: { tenantId: tenant.id, companyId: company.id, sku: product.sku } },
      update: { name: product.name, price: product.price, cost: product.cost, isActive: true },
      create: {
        id: uuid(), tenantId: tenant.id, companyId: company.id,
        categoryId: categories.get(product.category), name: product.name, sku: product.sku,
        description: "Producto de demostración para pruebas del ERP", price: product.price,
        cost: product.cost, currentStock: product.stock, minStock: 5,
      },
    });
  }

  console.log("Seed completed successfully!");
  console.log("  Tenant: default (slug)");
  console.log("  Admin: admin@erp.com / Admin123!");
  console.log(`  Test products: ${products.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
