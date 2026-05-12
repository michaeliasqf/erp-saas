"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Product } from "@/types";
import { inventoryService } from "@/services/inventory.service";
import { usePagination } from "@/hooks/use-pagination";
import { formatCurrency } from "@/lib/utils";
import { DataTable, Column } from "@/components/tables/data-table";
import { ProductForm } from "@/components/forms/product-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Edit, Trash2, Plus } from "lucide-react";
import { useT } from "@/lib/lang";

export default function InventoryPage() {
  const t = useT();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState<string>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const pagination = usePagination(1, 10);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["products", pagination.page, pagination.limit, searchTerm, sortColumn, sortDirection],
    queryFn: () =>
      inventoryService.getProducts({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm || undefined,
        sortBy: sortColumn,
        sortOrder: sortDirection,
      }),
    staleTime: 1 * 60 * 1000,
  });

  const displayProducts = data?.data || [];
  const displayTotal = data?.total || 0;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => inventoryService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(t("inventory.productDeleted"));
    },
    onError: (error: any) => {
      toast.error(error.message || t("inventory.failedDeleteProduct"));
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    pagination.setPage(1);
    refetch();
  };

  const handleAdd = () => {
    setSelectedProduct(null);
    setIsFormOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const handleDelete = (product: Product) => {
    if (confirm(t("inventory.deleteConfirmProduct").replace("{name}", product.name))) {
      deleteMutation.mutate(product.id);
    }
  };

  const handleSort = (columnId: string, direction: "asc" | "desc") => {
    setSortColumn(columnId);
    setSortDirection(direction);
  };

  const columns: Column<Product>[] = [
    {
      id: "name",
      header: t("inventory.product"),
      accessorKey: "name",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">SKU: {row.original.sku}</div>
        </div>
      ),
    },
    {
      id: "category",
      header: t("inventory.category"),
      accessorKey: "category.name",
      cell: ({ row }) => row.original.category?.name || "-",
    },
    {
      id: "price",
      header: t("inventory.price"),
      accessorKey: "price",
      cell: ({ row }) => formatCurrency(row.original.price),
    },
    {
      id: "quantity",
      header: t("inventory.stockQuantity"),
      accessorKey: "quantity",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.quantity <= 0
              ? "destructive"
              : row.original.quantity <= row.original.minStock
              ? "warning"
              : "success"
          }
        >
          {row.original.quantity}
        </Badge>
      ),
    },
    {
      id: "isActive",
      header: t("inventory.status"),
      accessorKey: "isActive",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "success" : "secondary"}>
          {row.original.isActive ? t("inventory.active") : t("inventory.inactive")}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("inventory.title")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t("inventory.description")}</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          {t("inventory.addProduct")}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
          <Input
            placeholder={t("inventory.searchProducts")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
        </form>
      </div>

      <DataTable
        columns={columns}
        data={displayProducts}
        loading={isLoading}
        totalItems={displayTotal}
        currentPage={pagination.page}
        totalPages={Math.ceil(displayTotal / pagination.limit)}
        pageSize={pagination.limit}
        onPageChange={pagination.setPage}
        onSort={handleSort}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        emptyMessage={t("inventory.noProducts")}
        addButtonText={t("inventory.addProduct")}
        onAdd={handleAdd}
        actions={[
          {
            label: t("inventory.edit"),
            variant: "outline",
            onClick: handleEdit,
          },
          {
            label: t("inventory.delete"),
            variant: "destructive",
            onClick: handleDelete,
          },
        ]}
      />

      <ProductForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedProduct(null);
        }}
        product={selectedProduct}
      />
    </div>
  );
}
