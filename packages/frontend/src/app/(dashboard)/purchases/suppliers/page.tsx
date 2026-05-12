"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Supplier } from "@/types";
import { purchasesService } from "@/services/purchases.service";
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
import { useT } from "@/lib/lang";
import { Search, Edit, Trash2, Plus, Loader2, Mail, Phone, User } from "lucide-react";

function mockSuppliers(): Supplier[] {
  return [
    {
      id: "1",
      name: "Global Supplies Co.",
      email: "orders@globalsupplies.com",
      phone: "+1 (555) 111-2222",
      address: "100 Supply Chain Dr, Chicago, IL 60601",
      taxId: "US112233445",
      contactName: "John Smith",
      createdAt: new Date("2023-03-10"),
      updatedAt: new Date("2024-01-05"),
    },
    {
      id: "2",
      name: "Tech Components Ltd",
      email: "sales@techcomponents.com",
      phone: "+1 (555) 333-4444",
      address: "200 Electronics Way, Austin, TX 78701",
      taxId: "US554433221",
      contactName: "Sarah Johnson",
      createdAt: new Date("2023-05-20"),
      updatedAt: new Date("2023-12-15"),
    },
    {
      id: "3",
      name: "Industrial Parts Inc.",
      email: "info@industrialparts.com",
      phone: "+1 (555) 555-6666",
      address: "300 Factory Rd, Detroit, MI 48201",
      taxId: "US998877665",
      contactName: "Mike Wilson",
      createdAt: new Date("2023-09-01"),
      updatedAt: new Date("2024-01-10"),
    },
  ];
}

export default function SuppliersPage() {
  const t = useT();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    taxId: "",
    contactName: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const pagination = usePagination(1, 10);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["suppliers", pagination.page, pagination.limit, searchTerm],
    queryFn: () =>
      purchasesService.getSuppliers({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm || undefined,
      }),
    staleTime: 1 * 60 * 1000,
  });

  const displaySuppliers = data?.data || mockSuppliers();
  const displayTotal = data?.total || 3;

  const createMutation = useMutation({
    mutationFn: (data: Partial<Supplier>) => purchasesService.createSupplier(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      toast.success(t("suppliers.supplierCreated"));
      setIsFormOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || t("suppliers.failedCreateSupplier"));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Supplier> }) =>
      purchasesService.updateSupplier(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      toast.success(t("suppliers.supplierUpdated"));
      setIsFormOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || t("suppliers.failedUpdateSupplier"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => purchasesService.deleteSupplier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      toast.success(t("suppliers.supplierDeleted"));
    },
    onError: (error: any) => {
      toast.error(error.message || t("suppliers.failedDeleteSupplier"));
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      taxId: "",
      contactName: "",
    });
    setFormErrors({});
    setEditingSupplier(null);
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

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      taxId: supplier.taxId || "",
      contactName: supplier.contactName || "",
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleDelete = (supplier: Supplier) => {
    if (confirm(t("suppliers.deleteConfirmSupplier").replace("{name}", supplier.name))) {
      deleteMutation.mutate(supplier.id);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) {
      errors.name = t("suppliers.nameRequired");
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = t("suppliers.emailInvalid");
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const data = {
      name: formData.name.trim(),
      email: formData.email.trim() || undefined,
      phone: formData.phone.trim() || undefined,
      address: formData.address.trim() || undefined,
      taxId: formData.taxId.trim() || undefined,
      contactName: formData.contactName.trim() || undefined,
    };

    if (editingSupplier) {
      updateMutation.mutate({ id: editingSupplier.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const columns: Column<Supplier>[] = [
    {
      id: "name",
      header: t("suppliers.supplier"),
      accessorKey: "name",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          {row.original.contactName && (
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
              <User className="h-3 w-3 mr-1" />
              {row.original.contactName}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "email",
      header: t("suppliers.email"),
      accessorKey: "email",
      cell: ({ row }) =>
        row.original.email ? (
          <span className="flex items-center text-sm">
            <Mail className="h-3 w-3 mr-1 text-gray-400" />
            {row.original.email}
          </span>
        ) : (
          "-"
        ),
    },
    {
      id: "phone",
      header: t("suppliers.phone"),
      accessorKey: "phone",
      cell: ({ row }) =>
        row.original.phone ? (
          <span className="flex items-center">
            <Phone className="h-3 w-3 mr-1 text-gray-400" />
            {row.original.phone}
          </span>
        ) : (
          "-"
        ),
    },
    {
      id: "taxId",
      header: t("suppliers.taxId"),
      accessorKey: "taxId",
      cell: ({ row }) => row.original.taxId || "-",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("suppliers.title")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t("suppliers.description")}</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          {t("suppliers.addSupplier")}
        </Button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <Input
          placeholder={t("suppliers.searchSuppliers")}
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
        data={displaySuppliers}
        loading={isLoading}
        totalItems={displayTotal}
        currentPage={pagination.page}
        totalPages={Math.ceil(displayTotal / pagination.limit)}
        pageSize={pagination.limit}
        onPageChange={pagination.setPage}
        emptyMessage={t("suppliers.noSuppliers")}
        addButtonText={t("suppliers.addSupplier")}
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingSupplier ? t("suppliers.editSupplier") : t("suppliers.createSupplier")}</DialogTitle>
            <DialogDescription>
              {editingSupplier
                ? t("suppliers.updateSupplierInfo")
                : t("suppliers.createSupplierInfo")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("suppliers.name")} *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isPending}
                className={formErrors.name ? "border-red-500" : ""}
              />
              {formErrors.name && <p className="text-sm text-red-500">{formErrors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("suppliers.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={isPending}
                  className={formErrors.email ? "border-red-500" : ""}
                />
                {formErrors.email && <p className="text-sm text-red-500">{formErrors.email}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t("suppliers.phone")}</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactName">{t("suppliers.contactPerson")}</Label>
                <Input
                  id="contactName"
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxId">{t("suppliers.taxId")}</Label>
                <Input
                  id="taxId"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">{t("suppliers.address")}</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                disabled={isPending}
              />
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
                ) : editingSupplier ? (
                  t("suppliers.updateSupplier")
                ) : (
                  t("suppliers.createSupplierBtn")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
