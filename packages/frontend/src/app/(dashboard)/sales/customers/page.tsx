"use client";

import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Customer } from "@/types";
import { salesService } from "@/services/sales.service";
import { usePagination } from "@/hooks/use-pagination";
import { DataTable, Column } from "@/components/tables/data-table";
import { CustomerForm } from "@/components/forms/customer-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Mail, Phone, MapPin } from "lucide-react";
import { useT } from "@/lib/lang";

function mockCustomers(): Customer[] {
  return [
    {
      id: "1",
      name: "Acme Corporation",
      email: "contact@acme.com",
      phone: "+1 (555) 123-4567",
      address: "123 Business Ave, New York, NY 10001",
      taxId: "US123456789",
      createdAt: new Date("2023-06-15"),
      updatedAt: new Date("2024-01-10"),
    },
    {
      id: "2",
      name: "Tech Solutions Inc.",
      email: "info@techsolutions.com",
      phone: "+1 (555) 987-6543",
      address: "456 Tech Blvd, San Francisco, CA 94102",
      taxId: "US987654321",
      createdAt: new Date("2023-08-20"),
      updatedAt: new Date("2023-12-05"),
    },
    {
      id: "3",
      name: "Global Trade Ltd",
      email: "sales@globaltrade.com",
      phone: "+44 (20) 1234-5678",
      address: "789 Commerce St, London EC1A 1BB",
      taxId: "GB123456789",
      createdAt: new Date("2023-11-01"),
      updatedAt: new Date("2024-01-15"),
    },
  ];
}

export default function CustomersPage() {
  const t = useT();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const pagination = usePagination(1, 10);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["customers", pagination.page, pagination.limit, searchTerm],
    queryFn: () =>
      salesService.getCustomers({
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm || undefined,
      }),
    staleTime: 1 * 60 * 1000,
  });

  const displayCustomers = data?.data || mockCustomers();
  const displayTotal = data?.total || 3;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => salesService.deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success(t("customers.customerDeleted"));
    },
    onError: (error: any) => {
      toast.error(error.message || t("customers.failedDeleteCustomer"));
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    pagination.setPage(1);
    refetch();
  };

  const handleAdd = () => {
    setSelectedCustomer(null);
    setIsFormOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const handleDelete = (customer: Customer) => {
    if (confirm(t("customers.deleteConfirmCustomer").replace("{name}", customer.name))) {
      deleteMutation.mutate(customer.id);
    }
  };

  const columns: Column<Customer>[] = [
    {
      id: "name",
      header: t("customers.name"),
      accessorKey: "name",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          {row.original.email && (
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
              <Mail className="h-3 w-3 mr-1" />
              {row.original.email}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "phone",
      header: t("customers.phone"),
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
      id: "address",
      header: t("customers.address"),
      accessorKey: "address",
      cell: ({ row }) =>
        row.original.address ? (
          <span className="flex items-start text-sm">
            <MapPin className="h-3 w-3 mr-1 mt-1 text-gray-400 shrink-0" />
            <span className="line-clamp-2">{row.original.address}</span>
          </span>
        ) : (
          "-"
        ),
    },
    {
      id: "taxId",
      header: t("customers.taxId"),
      accessorKey: "taxId",
      cell: ({ row }) => row.original.taxId || "-",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("customers.title")}</h1>
          <p className="text-gray-500 dark:text-gray-400">{t("customers.description")}</p>
        </div>
        <Button onClick={handleAdd}>
          <Search className="mr-2 h-4 w-4" />
          {t("customers.addCustomer")}
        </Button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <Input
          placeholder={t("customers.searchCustomers")}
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
        data={displayCustomers}
        loading={isLoading}
        totalItems={displayTotal}
        currentPage={pagination.page}
        totalPages={Math.ceil(displayTotal / pagination.limit)}
        pageSize={pagination.limit}
        onPageChange={pagination.setPage}
        emptyMessage={t("customers.noCustomers")}
        addButtonText={t("customers.addCustomer")}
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

      <CustomerForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedCustomer(null);
        }}
        customer={selectedCustomer}
      />
    </div>
  );
}
