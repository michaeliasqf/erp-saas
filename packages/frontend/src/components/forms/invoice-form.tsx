"use client";

import { useEffect, useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Customer, Product } from "@/types";
import { salesService } from "@/services/sales.service";
import { buildInvoicePayload, CreateInvoicePayload } from "@/services/invoice-payload";
import { inventoryService } from "@/services/inventory.service";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useT } from "@/lib/lang";

interface InvoiceFormProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LineItemForm {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export function InvoiceForm({ isOpen, onClose }: InvoiceFormProps) {
  const t = useT();
  const queryClient = useQueryClient();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({
    customerId: "",
    notes: "",
    dueDate: "",
    tax: "0",
    discount: "0",
  });
  const [lineItems, setLineItems] = useState<LineItemForm[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      loadCustomers();
      loadProducts();
      setFormData({
        customerId: "",
        notes: "",
        dueDate: "",
        tax: "0",
        discount: "0",
      });
      setLineItems([]);
      setErrors({});
    }
  }, [isOpen]);

  const loadCustomers = async () => {
    try {
      const response = await salesService.getCustomers({ limit: 100 });
      setCustomers(response.data);
    } catch (error) {
      console.error("Failed to load customers:", error);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await inventoryService.getProducts({ limit: 100, isActive: true });
      setProducts(response.data);
    } catch (error) {
      console.error("Failed to load products:", error);
    }
  };

  const generateId = () => Math.random().toString(36).substring(2, 9);

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        id: generateId(),
        productId: "",
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const removeLineItem = (id: string) => {
    setLineItems(lineItems.filter((item) => item.id !== id));
  };

  const updateLineItem = (id: string, field: string, value: any) => {
    setLineItems(
      lineItems.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          if (field === "productId") {
            const product = products.find((p) => p.id === value);
            if (product) {
              updated.unitPrice = product.price;
            }
          }
          return updated;
        }
        return item;
      })
    );
  };

  const calculateSubtotal = () => {
    return lineItems.reduce((total, item) => total + item.quantity * item.unitPrice, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const tax = parseFloat(formData.tax) || 0;
    const discount = parseFloat(formData.discount) || 0;
    return subtotal + tax - discount;
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerId) {
      newErrors.customerId = t("sales.customerRequired");
    }
    if (lineItems.length === 0) {
      newErrors.lineItems = t("sales.lineItemsRequired");
    }
    if (lineItems.some((item) => !item.productId)) {
      newErrors.lineItems = t("sales.lineItemsProductRequired");
    }
    if (lineItems.some((item) => item.quantity <= 0)) {
      newErrors.lineItems = t("sales.lineItemsQuantityRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createMutation = useMutation({
    mutationFn: (data: CreateInvoicePayload) => salesService.createInvoice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      // La factura afecta contadores, ventas y productos más vendidos.
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(t("sales.invoiceCreated"));
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.message || t("sales.failedCreateInvoice"));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const data = buildInvoicePayload({
      customerId: formData.customerId,
      notes: formData.notes,
      dueDate: formData.dueDate,
      tax: parseFloat(formData.tax) || 0,
      discount: parseFloat(formData.discount) || 0,
      lineItems: lineItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    });

    createMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("sales.createInvoice")}</DialogTitle>
          <DialogDescription>{t("sales.createInvoiceDesc")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerId">{t("sales.customer")} *</Label>
              <Select
                value={formData.customerId}
                onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                disabled={createMutation.isPending}
              >
                <SelectTrigger className={errors.customerId ? "border-red-500" : ""}>
                  <SelectValue placeholder={t("sales.customerSelect")} />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.customerId && <p className="text-sm text-red-500">{errors.customerId}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">{t("sales.dueDate")}</Label>
              <Input
                id="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                disabled={createMutation.isPending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>{t("sales.lineItems")} *</Label>
              <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                <Plus className="mr-2 h-4 w-4" />
                {t("sales.addItem")}
              </Button>
            </div>
            {errors.lineItems && <p className="text-sm text-red-500">{errors.lineItems}</p>}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40%]">{t("sales.product")}</TableHead>
                    <TableHead className="w-[20%]">{t("sales.quantity")}</TableHead>
                    <TableHead className="w-[20%]">{t("sales.unitPrice")}</TableHead>
                    <TableHead className="w-[15%]">{t("sales.total")}</TableHead>
                    <TableHead className="w-[5%]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lineItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                        {t("sales.noItemsAdded")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    lineItems.map((item) => {
                      const product = products.find((p) => p.id === item.productId);
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Select
                              value={item.productId}
                              onValueChange={(value) => updateLineItem(item.id, "productId", value)}
                              disabled={createMutation.isPending}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("sales.selectProduct")} />
                              </SelectTrigger>
                              <SelectContent>
                                {products.map((p) => (
                                  <SelectItem key={p.id} value={p.id}>
                                    {p.name} ({formatCurrency(p.price)})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) =>
                                updateLineItem(item.id, "quantity", parseInt(e.target.value) || 0)
                              }
                              disabled={createMutation.isPending}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.unitPrice}
                              onChange={(e) =>
                                updateLineItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)
                              }
                              disabled={createMutation.isPending}
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatCurrency(item.quantity * item.unitPrice)}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeLineItem(item.id)}
                              disabled={createMutation.isPending}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tax">{t("sales.tax")} (₲)</Label>
              <Input
                id="tax"
                type="number"
                min="0"
                step="0.01"
                value={formData.tax}
                onChange={(e) => setFormData({ ...formData, tax: e.target.value })}
                disabled={createMutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount">{t("sales.discount")} (₲)</Label>
              <Input
                id="discount"
                type="number"
                min="0"
                step="0.01"
                value={formData.discount}
                onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                disabled={createMutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label>Total</Label>
              <div className="h-10 flex items-center font-bold text-lg px-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                {formatCurrency(calculateTotal())}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">{t("sales.notes")}</Label>
            <Input
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              disabled={createMutation.isPending}
              placeholder={t("sales.notesPlaceholder")}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={createMutation.isPending}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("common.creating")}
                </>
              ) : (
                t("sales.createInvoice")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
