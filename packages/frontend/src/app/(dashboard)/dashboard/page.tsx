"use client";

import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import {
  LayoutDashboard,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/ui/page-header";
import { dashboardService } from "@/services/dashboard.service";
import { formatCurrency } from "@/lib/utils";
import { useT } from "@/lib/lang";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  loading,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: string;
  loading?: boolean;
}) {
  return (
    <Card className="stat-card glass border border-border/50 hover:border-primary/20 transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            {trend && (
              <p className="text-xs text-success flex items-center mt-1">
                <ArrowUpRight className="mr-1 h-3 w-3" />
                {trend}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

const defaultMetrics = {
  totalSales: 0,
  totalPurchases: 0,
  totalProducts: 0,
  totalCustomers: 0,
  totalSuppliers: 0,
  totalInvoices: 0,
  totalPurchasesCount: 0,
  salesThisMonth: 0,
  purchasesThisMonth: 0,
};

export default function DashboardPage() {
  const t = useT();
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["dashboard", "metrics"],
    queryFn: dashboardService.getMetrics,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const { data: salesTrend, isLoading: trendLoading } = useQuery({
    queryKey: ["dashboard", "sales-trend"],
    queryFn: () => dashboardService.getSalesTrend(6),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const { data: topProducts, isLoading: productsLoading } = useQuery({
    queryKey: ["dashboard", "top-products"],
    queryFn: () => dashboardService.getTopProducts(5),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const displayMetrics = metrics || defaultMetrics;
  const displayTrend = salesTrend || [];
  const displayTopProducts = topProducts || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={t("dashboard.title")}
        description={t("dashboard.description")}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title={t("dashboard.totalSales")}
          value={formatCurrency(displayMetrics.totalSales)}
          icon={DollarSign}
          trend={`+12.5% ${t("dashboard.fromLastMonth")}`}
          loading={metricsLoading}
        />
        <MetricCard
          title={t("dashboard.totalProducts")}
          value={displayMetrics.totalProducts}
          icon={Package}
          loading={metricsLoading}
        />
        <MetricCard
          title={t("dashboard.customers")}
          value={displayMetrics.totalCustomers}
          icon={Users}
          trend={`+8 ${t("dashboard.newThisMonth")}`}
          loading={metricsLoading}
        />
        <MetricCard
          title={t("dashboard.purchases")}
          value={formatCurrency(displayMetrics.totalPurchases)}
          icon={ShoppingCart}
          loading={metricsLoading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1 glass border border-border/50">
          <CardHeader>
            <CardTitle>{t("dashboard.salesPurchasesTrend")}</CardTitle>
            <CardDescription>{t("dashboard.salesPurchasesTrendDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            {trendLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={displayTrend}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-muted-foreground" fontSize={12} />
                    <YAxis className="text-muted-foreground" fontSize={12} tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                        color: "var(--foreground)",
                      }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Line
                      type="monotone"
                      dataKey="sales"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ fill: "#3b82f6", strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="purchases"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={{ fill: "#f59e0b", strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 glass border border-border/50">
          <CardHeader>
            <CardTitle>{t("dashboard.topProducts")}</CardTitle>
            <CardDescription>{t("dashboard.topProductsDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={displayTopProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis type="number" className="text-muted-foreground" fontSize={12} tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" className="text-muted-foreground" fontSize={12} width={100} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                        color: "var(--foreground)",
                      }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                      {displayTopProducts.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass border border-border/50 card-hover">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("dashboard.invoices")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{displayMetrics.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">{t("dashboard.totalInvoicesIssued")}</p>
          </CardContent>
        </Card>
        <Card className="glass border border-border/50 card-hover">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("dashboard.purchaseOrders")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{displayMetrics.totalPurchasesCount}</div>
            <p className="text-xs text-muted-foreground">{t("dashboard.totalPurchaseOrders")}</p>
          </CardContent>
        </Card>
        <Card className="glass border border-border/50 card-hover">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t("dashboard.activeSuppliers")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{displayMetrics.totalSuppliers}</div>
            <p className="text-xs text-muted-foreground">{t("dashboard.activeSuppliers")}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
