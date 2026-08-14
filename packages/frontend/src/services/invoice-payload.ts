export interface InvoiceDraftInput {
  customerId: string;
  notes?: string;
  dueDate?: string;
  tax: number;
  discount: number;
  lineItems: Array<{ productId: string; quantity: number; unitPrice: number }>;
}

export interface CreateInvoicePayload {
  customerId: string;
  number: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
  dueDate?: string;
  items: Array<{ productId: string; quantity: number; unitPrice: number; subtotal: number }>;
}

/** Convierte el modelo del formulario al contrato exacto esperado por la API. */
export function buildInvoicePayload(input: InvoiceDraftInput, now = Date.now()): CreateInvoicePayload {
  const items = input.lineItems.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    subtotal: item.quantity * item.unitPrice,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);

  return {
    customerId: input.customerId,
    number: `FAC-${now}`,
    subtotal,
    tax: input.tax,
    discount: input.discount,
    total: subtotal + input.tax - input.discount,
    ...(input.notes ? { notes: input.notes } : {}),
    ...(input.dueDate ? { dueDate: new Date(`${input.dueDate}T00:00:00.000Z`).toISOString() } : {}),
    items,
  };
}
