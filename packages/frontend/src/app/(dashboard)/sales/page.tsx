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
import { Search, Plus } from "lucide-react";
import { useT } from "@/lib/lang";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const statusColors: Record<Invoice["status"], "default" | "secondary" | "success" | "warning" | "destructive"> = {
  draft: "secondary",
  issued: "warning",
  paid: "success",
  cancelled: "default",
};

export default function SalesPage() {
  const t = useT();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  const { data: selectedInvoice, isLoading: isLoadingInvoice } = useQuery({
    queryKey: ["invoices", "detail", selectedInvoiceId],
    queryFn: () => salesService.getInvoice(selectedInvoiceId!),
    enabled: Boolean(selectedInvoiceId),
  });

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
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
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
    setSelectedInvoiceId(invoice.id);
  };

  const changeStatus = (status: Invoice["status"]) => {
    if (!selectedInvoice) return;
    updateStatusMutation.mutate({ id: selectedInvoice.id, status }, {
      onSuccess: (updated) => queryClient.setQueryData(
        ["invoices", "detail", selectedInvoice.id], updated
      ),
    });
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
            <SelectItem value="issued">{t("sales.issued")}</SelectItem>
            <SelectItem value="paid">{t("sales.paid")}</SelectItem>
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

      <Dialog open={Boolean(selectedInvoiceId)} onOpenChange={(open) => !open && setSelectedInvoiceId(null)}>
        <DialogContent className="sm:max-w-[760px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedInvoice?.invoiceNumber || "Cargando factura..."}</DialogTitle>
            <DialogDescription>
              {selectedInvoice ? `${selectedInvoice.customer?.name || "Cliente"} · ${formatDate(selectedInvoice.createdAt)}` : "Consultando los datos completos"}
            </DialogDescription>
          </DialogHeader>
          {isLoadingInvoice || !selectedInvoice ? (
            <div className="py-10 text-center text-muted-foreground">Cargando...</div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div><p className="text-sm text-muted-foreground">Estado</p><Badge variant={statusColors[selectedInvoice.status]}>{selectedInvoice.status.toUpperCase()}</Badge></div>
                <div className="text-right"><p className="text-sm text-muted-foreground">Total</p><p className="text-2xl font-bold">{formatCurrency(selectedInvoice.total)}</p></div>
              </div>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader><TableRow><TableHead>Producto</TableHead><TableHead>Cantidad</TableHead><TableHead>Precio</TableHead><TableHead className="text-right">Subtotal</TableHead></TableRow></TableHeader>
                  <TableBody>{selectedInvoice.lineItems?.map((item) => (
                    <TableRow key={item.id}><TableCell>{item.product?.name || item.productId}</TableCell><TableCell>{item.quantity}</TableCell><TableCell>{formatCurrency(item.unitPrice)}</TableCell><TableCell className="text-right">{formatCurrency(item.total)}</TableCell></TableRow>
                  ))}</TableBody>
                </Table>
              </div>
              <div className="ml-auto max-w-xs space-y-1 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(selectedInvoice.subtotal)}</span></div>
                <div className="flex justify-between"><span>Impuesto</span><span>{formatCurrency(selectedInvoice.tax)}</span></div>
                <div className="flex justify-between"><span>Descuento</span><span>-{formatCurrency(selectedInvoice.discount)}</span></div>
              </div>
              {selectedInvoice.notes && <div><p className="text-sm font-medium">Notas</p><p className="text-sm text-muted-foreground">{selectedInvoice.notes}</p></div>}
            </div>
          )}
          <DialogFooter className="gap-2">
            {selectedInvoice?.status === "draft" && <Button onClick={() => changeStatus("issued")} disabled={updateStatusMutation.isPending}>Emitir factura</Button>}
            {selectedInvoice?.status === "issued" && <Button onClick={() => changeStatus("paid")} disabled={updateStatusMutation.isPending}>Marcar pagada</Button>}
            {(selectedInvoice?.status === "draft" || selectedInvoice?.status === "issued") && <Button variant="destructive" onClick={() => changeStatus("cancelled")} disabled={updateStatusMutation.isPending}>Cancelar factura</Button>}
            <Button variant="outline" onClick={() => setSelectedInvoiceId(null)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
