"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Invoice } from "@/types";
import { salesService } from "@/services/sales.service";
import { usePagination } from "@/hooks/use-pagination";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DataTable, Column } from "@/components/tables/data-table";
import { InvoiceForm } from "@/components/forms/invoice-form";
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
import { Search, Eye, Plus } from "lucide-react";
import { useT } from "@/lib/lang";

const statusColors: Record<Invoice["status"], "default" | "secondary" | "success" | "warning" | "destructive"> = {
  draft: "secondary",
  pending: "warning",
  paid: "success",
  overdue: "destructive",
  cancelled: "default",
};

export default function SalesPage() {
  const t = useT();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const pagination = usePagination(1, 10);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["invoices", pagination.page, pagination.limit, searchTerm, statusFilter],
    queryFn: () =>
      salesService.getInvoices({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm || undefined,
        status: (statusFilter as Invoice["status"]) || undefined,
      }),
    staleTime: 1 * 60 * 1000,
  });

  const displayInvoices = data?.data || [];
  const displayTotal = data?.total || 0;

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Invoice["status"] }) =>
      salesService.updateInvoiceStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success(t("sales.invoiceStatusUpdated"));
    },
    onError: (error: any) => {
      toast.error(error.message || t("sales.failedUpdateStatus"));
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    pagination.setPage(1);
    refetch();
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value === "all" ? "" : value);
    pagination.setPage(1);
  };

  const handleView = (invoice: Invoice) => {
    toast.info(t("sales.viewingInvoice") + " " + invoice.invoiceNumber);
  };

  const columns: Column<Invoice>[] = [
    {
      id: "invoiceNumber",
      header: t("sales.invoice"),
      accessorKey: "invoiceNumber",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.invoiceNumber}</div>
      ),
    },
    {
      id: "customer",
      header: t("sales.customer"),
      accessorKey: "customer.name",
      cell: ({ row }) => row.original.customer?.name || "-",
    },
    {
      id: "total",
      header: t("sales.total"),
      accessorKey: "total",
      cell: ({ row }) => (
        <div className="font-medium">{formatCurrency(row.original.total)}</div>
      ),
    },
    {
      id: "status",
      header: t("sales.status"),
      accessorKey: "status",
      cell: ({ row }) => (
        <Badge variant={statusColors[row.original.status]}>
          {row.original.status.charAt(0).toUpperCase() + row.original.status.slice(1)}
        </Badge>
      ),
    },
    {
      id: "dueDate",
      header: t("sales.dueDate"),
      accessorKey: "dueDate",
      cell: ({ row }) => (row.original.dueDate ? formatDate(row.original.dueDate) : "-"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("sales.title")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t("sales.description")}</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("sales.createInvoice")}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
          <Input
            placeholder={t("sales.searchInvoices")}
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
            <SelectValue placeholder={t("sales.filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("sales.allStatus")}</SelectItem>
            <SelectItem value="draft">{t("sales.draft")}</SelectItem>
            <SelectItem value="pending">{t("sales.pending")}</SelectItem>
            <SelectItem value="paid">{t("sales.paid")}</SelectItem>
            <SelectItem value="overdue">{t("sales.overdue")}</SelectItem>
            <SelectItem value="cancelled">{t("sales.cancelled")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={displayInvoices}
        loading={isLoading}
        totalItems={displayTotal}
        currentPage={pagination.page}
        totalPages={Math.ceil(displayTotal / pagination.limit)}
        pageSize={pagination.limit}
        onPageChange={pagination.setPage}
        emptyMessage={t("sales.noInvoices")}
        addButtonText={t("sales.createInvoice")}
        onAdd={() => setIsFormOpen(true)}
        actions={[
          {
            label: t("common.view"),
            variant: "outline",
            onClick: handleView,
          },
        ]}
      />

      <InvoiceForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} />
    </div>
  );
}
