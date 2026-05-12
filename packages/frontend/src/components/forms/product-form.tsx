"use client";

import { useEffect, useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Product, Category } from "@/types";
import { inventoryService } from "@/services/inventory.service";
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
import { Loader2 } from "lucide-react";
import { useT } from "@/lib/lang";

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
}

export function ProductForm({ isOpen, onClose, product }: ProductFormProps) {
  const t = useT();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    description: "",
    price: "0",
    cost: "0",
    quantity: "0",
    minStock: "0",
    categoryId: "",
    isActive: true,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      loadCategories();
      if (product) {
        setFormData({
          name: product.name,
          sku: product.sku,
          description: product.description || "",
          price: product.price.toString(),
          cost: product.cost.toString(),
          quantity: product.quantity.toString(),
          minStock: product.minStock.toString(),
          categoryId: product.categoryId,
          isActive: product.isActive,
        });
      } else {
        setFormData({
          name: "",
          sku: "",
          description: "",
          price: "0",
          cost: "0",
          quantity: "0",
          minStock: "0",
          categoryId: "",
          isActive: true,
        });
      }
      setErrors({});
    }
  }, [isOpen, product]);

  const loadCategories = async () => {
    try {
      const data = await inventoryService.getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = t("inventory.nameRequired");
    }
    if (!formData.sku.trim()) {
      newErrors.sku = t("inventory.skuRequired");
    }
    if (!formData.categoryId) {
      newErrors.categoryId = t("inventory.categoryRequired");
    }
    if (parseFloat(formData.price) < 0) {
      newErrors.price = t("inventory.priceNonNegative");
    }
    if (parseFloat(formData.cost) < 0) {
      newErrors.cost = t("inventory.costNonNegative");
    }
    if (parseInt(formData.quantity) < 0) {
      newErrors.quantity = t("inventory.quantityNonNegative");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createMutation = useMutation({
    mutationFn: (data: Partial<Product>) => inventoryService.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(t("inventory.productCreated"));
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.message || t("inventory.failedCreateProduct"));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Product> }) =>
      inventoryService.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(t("inventory.productUpdated"));
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.message || t("inventory.failedUpdateProduct"));
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const data = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      description: formData.description.trim() || undefined,
      price: parseFloat(formData.price),
      cost: parseFloat(formData.cost),
      quantity: parseInt(formData.quantity),
      minStock: parseInt(formData.minStock),
      categoryId: formData.categoryId,
      isActive: formData.isActive,
    };

    if (product) {
      updateMutation.mutate({ id: product.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{product ? t("inventory.editProduct") : t("inventory.createProduct")}</DialogTitle>
          <DialogDescription>
            {product
              ? t("inventory.updateProductInfo")
              : t("inventory.createProductInfo")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("inventory.name")} *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isPending}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="sku">{t("inventory.sku")} *</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                disabled={isPending}
                className={errors.sku ? "border-red-500" : ""}
              />
              {errors.sku && <p className="text-sm text-red-500">{errors.sku}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("inventory.descLabel")}</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoryId">{t("inventory.category")} *</Label>
            <Select
              value={formData.categoryId || undefined}
              onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
              disabled={isPending}
            >
              <SelectTrigger className={errors.categoryId ? "border-red-500" : ""}>
                <SelectValue placeholder={t("inventory.selectCategory")} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && <p className="text-sm text-red-500">{errors.categoryId}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">{t("inventory.price")} (₲) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                disabled={isPending}
                className={errors.price ? "border-red-500" : ""}
              />
              {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="cost">{t("inventory.cost")} (₲) *</Label>
              <Input
                id="cost"
                type="number"
                step="0.01"
                min="0"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                disabled={isPending}
                className={errors.cost ? "border-red-500" : ""}
              />
              {errors.cost && <p className="text-sm text-red-500">{errors.cost}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">{t("inventory.stockQuantity")} *</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                disabled={isPending}
                className={errors.quantity ? "border-red-500" : ""}
              />
              {errors.quantity && <p className="text-sm text-red-500">{errors.quantity}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">{t("inventory.minStockLevel")}</Label>
              <Input
                id="minStock"
                type="number"
                min="0"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                disabled={isPending}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              {t("inventory.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("inventory.saving")}
                </>
              ) : product ? (
                t("inventory.updateProduct")
              ) : (
                t("inventory.createProductBtn")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
