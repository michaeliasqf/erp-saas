"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Purchase } from "@/types";
import { purchasesService } from "@/services/purchases.service";
import { usePagination } from "@/hooks/use-pagination";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DataTable, Column } from "@/components/tables/data-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useT } from "@/lib/lang";
import { Search, Eye, Plus } from "lucide-react";

const statusColors: Record<Purchase["status"], "default" | "secondary" | "success" | "warning" | "destructive"> = {
  draft: "secondary",
  pending: "warning",
  received: "success",
  cancelled: "default",
};

function mockPurchases(): Purchase[] {
  return [
    {
      id: "1",
      purchaseNumber: "PO-2024-001",
      supplierId: "1",
      supplier: {
        id: "1",
        name: "Global Supplies Co.",
        email: "orders@globalsupplies.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      status: "received",
      subtotal: 5000.0,
      tax: 500.0,
      discount: 0,
      total: 5500.0,
      createdAt: new Date("2024-01-10"),
      updatedAt: new Date("2024-01-15"),
      expectedDate: new Date("2024-01-20"),
      receivedAt: new Date("2024-01-15"),
    },
    {
      id: "2",
      purchaseNumber: "PO-2024-002",
      supplierId: "2",
      supplier: {
        id: "2",
        name: "Tech Components Ltd",
        email: "sales@techcomponents.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      status: "pending",
      subtotal: 3200.0,
      tax: 320.0,
      discount: 150.0,
      total: 3370.0,
      createdAt: new Date("2024-01-22"),
      updatedAt: new Date("2024-01-22"),
      expectedDate: new Date("2024-02-05"),
    },
    {
      id: "3",
      purchaseNumber: "PO-2024-003",
      supplierId: "3",
      supplier: {
        id: "3",
        name: "Industrial Parts Inc.",
        email: "info@industrialparts.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      status: "cancelled",
      subtotal: 1800.0,
      tax: 180.0,
      discount: 0,
      total: 1980.0,
      createdAt: new Date("2023-12-15"),
      updatedAt: new Date("2023-12-18"),
      expectedDate: new Date("2024-01-01"),
    },
  ];
}

export default function PurchasesPage() {
  const t = useT();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const pagination = usePagination(1, 10);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["purchases", pagination.page, pagination.limit, searchTerm, statusFilter],
    queryFn: () =>
      purchasesService.getPurchases({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm || undefined,
        status: (statusFilter as Purchase["status"]) || undefined,
      }),
    staleTime: 1 * 60 * 1000,
  });

  const displayPurchases = data?.data || mockPurchases();
  const displayTotal = data?.total || 3;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    pagination.setPage(1);
    refetch();
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value === "all" ? "" : value);
    pagination.setPage(1);
  };

  const handleView = (purchase: Purchase) => {
    toast.info(`${t("purchases.viewingPO")} ${purchase.purchaseNumber}`);
  };

  const handleCreate = () => {
    toast.info(t("purchases.createPOFeature"));
  };

  const columns: Column<Purchase>[] = [
    {
      id: "purchaseNumber",
      header: t("purchases.purchaseOrder"),
      accessorKey: "purchaseNumber",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.purchaseNumber}</div>
      ),
    },
    {
      id: "supplier",
      header: t("purchases.supplier"),
      accessorKey: "supplier.name",
      cell: ({ row }) => row.original.supplier?.name || "-",
    },
    {
      id: "total",
      header: t("purchases.total"),
      accessorKey: "total",
      cell: ({ row }) => (
        <div className="font-medium">{formatCurrency(row.original.total)}</div>
      ),
    },
    {
      id: "status",
      header: t("purchases.status"),
      accessorKey: "status",
      cell: ({ row }) => (
        <Badge variant={statusColors[row.original.status]}>
          {row.original.status.charAt(0).toUpperCase() + row.original.status.slice(1)}
        </Badge>
      ),
    },
    {
      id: "expectedDate",
      header: t("purchases.expectedDate"),
      accessorKey: "expectedDate",
      cell: ({ row }) => (row.original.expectedDate ? formatDate(row.original.expectedDate) : "-"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("purchases.title")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t("purchases.description")}</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          {t("purchases.createPO")}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
          <Input
            placeholder={t("purchases.searchPO")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
        </form>
        <Select value={statusFilter || "all"} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("purchases.filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("purchases.allStatus")}</SelectItem>
            <SelectItem value="draft">{t("purchases.draft")}</SelectItem>
            <SelectItem value="pending">{t("purchases.pending")}</SelectItem>
            <SelectItem value="received">{t("purchases.received")}</SelectItem>
            <SelectItem value="cancelled">{t("purchases.cancelled")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={displayPurchases}
        loading={isLoading}
        totalItems={displayTotal}
        currentPage={pagination.page}
        totalPages={Math.ceil(displayTotal / pagination.limit)}
        pageSize={pagination.limit}
        onPageChange={pagination.setPage}
        emptyMessage={t("purchases.noPO")}
        addButtonText={t("purchases.createPO")}
        onAdd={handleCreate}
        actions={[
          {
            label: t("common.view"),
            variant: "outline",
            onClick: handleView,
          },
        ]}
      />
    </div>
  );
}
