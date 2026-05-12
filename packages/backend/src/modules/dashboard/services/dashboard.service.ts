import prisma from "../../../common/utils/prisma.js";
import { DashboardSummary } from "../schemas/dashboard.schema.js";

export class DashboardService {
  async getSummary(tenantId: string, companyId: string): Promise<DashboardSummary> {
    const [
      salesAgg,
      purchasesAgg,
      topProductsRaw,
      recentInvoices,
      lowStockProducts,
      customerCount,
      supplierCount,
      productCount,
    ] = await Promise.all([
      prisma.invoice.aggregate({
        where: { tenantId, companyId, deletedAt: null, status: { not: "CANCELLED" } },
        _count: true,
        _sum: { total: true },
      }),
      prisma.purchase.aggregate({
        where: { tenantId, companyId, deletedAt: null, status: { not: "CANCELLED" } },
        _count: true,
        _sum: { total: true },
      }),
      prisma.invoiceItem.groupBy({
        by: ["productId"],
        where: {
          invoice: { tenantId, companyId, deletedAt: null, status: { not: "CANCELLED" } },
        },
        _sum: { quantity: true, subtotal: true },
        orderBy: { _sum: { subtotal: "desc" } },
        take: 5,
      }),
      prisma.invoice.findMany({
        where: { tenantId, companyId, deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { customer: { select: { name: true } } },
      }),
      prisma.$queryRaw<Array<{ id: string; name: string; sku: string; current_stock: number; min_stock: number }>>`
        SELECT id, name, sku, current_stock, min_stock
        FROM products
        WHERE tenant_id = ${tenantId}::uuid
          AND company_id = ${companyId}::uuid
          AND deleted_at IS NULL
          AND is_active = true
          AND current_stock <= min_stock
        ORDER BY current_stock ASC
        LIMIT 10
      `,
      prisma.customer.count({
        where: { tenantId, companyId, deletedAt: null, isActive: true },
      }),
      prisma.supplier.count({
        where: { tenantId, companyId, deletedAt: null, isActive: true },
      }),
      prisma.product.count({
        where: { tenantId, companyId, deletedAt: null, isActive: true },
      }),
    ]);

    const productIds = topProductsRaw.map((p) => p.productId);
    const products = productIds.length > 0
      ? await prisma.product.findMany({
          where: { id: { in: productIds } },
          select: { id: true, name: true, sku: true },
        })
      : [];
    const productMap = new Map(products.map((p) => [p.id, p]));

    const topProducts = topProductsRaw.map((p) => ({
      id: p.productId,
      name: productMap.get(p.productId)?.name || "Unknown",
      sku: productMap.get(p.productId)?.sku || "",
      totalSold: p._sum.quantity || 0,
      totalRevenue: Number(p._sum.subtotal) || 0,
    }));

    const mappedLowStock = lowStockProducts.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      currentStock: p.current_stock,
      minStock: p.min_stock,
    }));

    return {
      totalSales: {
        count: salesAgg._count,
        total: Number(salesAgg._sum.total) || 0,
      },
      totalPurchases: {
        count: purchasesAgg._count,
        total: Number(purchasesAgg._sum.total) || 0,
      },
      topProducts,
      recentInvoices: recentInvoices.map((inv) => ({
        id: inv.id,
        number: inv.number,
        customerName: inv.customer.name,
        total: Number(inv.total),
        status: inv.status,
        createdAt: inv.createdAt,
      })),
      lowStockAlerts: mappedLowStock,
      customerCount,
      supplierCount,
      productCount,
    };
  }
}

export const dashboardService = new DashboardService();
