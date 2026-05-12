"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Category } from "@/types";
import { inventoryService } from "@/services/inventory.service";
import { usePagination } from "@/hooks/use-pagination";
import { DataTable, Column } from "@/components/tables/data-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search, Edit, Trash2, Plus, Loader2 } from "lucide-react";
import { useT } from "@/lib/lang";

function mockCategories(): Category[] {
  return [
    {
      id: "00000000-0000-0000-0000-000000000001",
      name: "Electrónicos",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "00000000-0000-0000-0000-000000000002",
      name: "Herramientas",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "00000000-0000-0000-0000-000000000003",
      name: "Oficina",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
}

export default function CategoriesPage() {
  const t = useT();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: "" });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const pagination = usePagination(1, 10);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["categories", pagination.page, pagination.limit, searchTerm],
    queryFn: () =>
      inventoryService.getCategories({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm || undefined,
      }),
    staleTime: 1 * 60 * 1000,
  });

  const displayCategories = data?.data || mockCategories();
  const displayTotal = data?.total || 3;

  const createMutation = useMutation({
    mutationFn: (data: Partial<Category>) => inventoryService.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(t("categories.categoryCreated"));
      setIsFormOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || t("categories.failedCreateCategory"));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Category> }) =>
      inventoryService.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(t("categories.categoryUpdated"));
      setIsFormOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || t("categories.failedUpdateCategory"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => inventoryService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(t("categories.categoryDeleted"));
    },
    onError: (error: any) => {
      toast.error(error.message || t("categories.failedDeleteCategory"));
    },
  });

  const resetForm = () => {
    setFormData({ name: "" });
    setFormErrors({});
    setEditingCategory(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    pagination.setPage(1);
    refetch();
  };

  const handleAdd = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleDelete = (category: Category) => {
    if (confirm(t("categories.deleteConfirmCategory").replace("{name}", category.name))) {
      deleteMutation.mutate(category.id);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) {
      errors.name = t("categories.nameRequired");
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const data = {
      name: formData.name.trim(),
    };

    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const columns: Column<Category>[] = [
    {
      id: "name",
      header: t("categories.name"),
      accessorKey: "name",
      cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    },
    ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("categories.title")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t("categories.subtitle")}</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          {t("categories.addCategory")}
        </Button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <Input
          placeholder={t("categories.searchCategories")}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" variant="outline" size="icon">
          <Search className="h-4 w-4" />
        </Button>
      </form>

      <DataTable
        columns={columns}
        data={displayCategories}
        loading={isLoading}
        totalItems={displayTotal}
        currentPage={pagination.page}
        totalPages={Math.ceil(displayTotal / pagination.limit)}
        pageSize={pagination.limit}
        onPageChange={pagination.setPage}
        emptyMessage={t("categories.noCategories")}
        addButtonText={t("categories.addCategory")}
        onAdd={handleAdd}
        actions={[
          {
            label: t("common.edit"),
            variant: "outline",
            onClick: handleEdit,
          },
          {
            label: t("common.delete"),
            variant: "destructive",
            onClick: handleDelete,
          },
        ]}
      />

      <Dialog open={isFormOpen} onOpenChange={(open) => !open && setIsFormOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? t("categories.editCategory") : t("categories.createCategory")}</DialogTitle>
            <DialogDescription>
              {editingCategory
                ? t("categories.updateCategoryInfo")
                : t("categories.createCategoryInfo")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("categories.name")} *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isPending}
                className={formErrors.name ? "border-red-500" : ""}
              />
              {formErrors.name && <p className="text-sm text-red-500">{formErrors.name}</p>}
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsFormOpen(false);
                  resetForm();
                }}
                disabled={isPending}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("common.saving")}
                  </>
                ) : editingCategory ? (
                  t("categories.updateCategory")
                ) : (
                  t("categories.createCategoryBtn")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
