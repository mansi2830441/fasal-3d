import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { db } from "../db";

export const CheckoutItemSchema = z.object({
  cropId: z.string().min(1, "Crop ID is required"),
  quantityKg: z
    .number({ invalid_type_error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1 kg"),
});

export const PlaceOrderSchema = z.object({
  items: z.array(CheckoutItemSchema).min(1, "Cart is empty"),
  city: z.string().min(2, "City is required").max(100),
  address: z.string().min(5, "Address is required").max(300),
  phone: z.string().regex(/^\+?[0-9\s\-()]{7,20}$/, "Enter a valid phone number"),
});

export type PlaceOrderInput = z.infer<typeof PlaceOrderSchema>;

// Legacy single-item checkout kept for backward compat
export const CheckoutInputSchema = z.object({
  cropId: z.string().min(1, "Crop ID is required"),
  quantityKg: z
    .number({ invalid_type_error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1 kg"),
});
export type CheckoutInput = z.infer<typeof CheckoutInputSchema>;

// ─── Multi-item cart checkout ─────────────────────────────────────────────────
export const placeOrder = createServerFn({ method: "POST" })
  .validator(PlaceOrderSchema)
  .handler(async ({ data }) => {
    const { verifyCsrf } = await import("../csrf.server");
    verifyCsrf();
    const { getSession } = await import("../auth.server");
    const session = await getSession();
    if (!session) throw new Error("Please sign in to place an order.");

    const results = [];

    for (const item of data.items) {
      const crop = await db.getCropById(item.cropId);
      if (!crop) throw new Error(`Crop not found: ${item.cropId}`);
      if (crop.quantityKg < item.quantityKg)
        throw new Error(`Insufficient stock for ${crop.name}: only ${crop.quantityKg} kg left.`);

      const ok = await db.updateCropStock(item.cropId, item.quantityKg);
      if (!ok) throw new Error(`Stock conflict for ${crop.name}. Please try again.`);

      const orderId = `FSL-${Math.floor(10000 + Math.random() * 90000)}`;
      const total = crop.pricePerKg * item.quantityKg;

      const order = await db.createOrder({
        id: orderId,
        crop: crop.name,
        qtyKg: item.quantityKg,
        total,
        buyer: session.name,
        city: data.city,
        farmer: `${crop.farmer} · ${crop.location}`,
      });
      results.push(order);
    }

    return { success: true, orders: results };
  });

// ─── Legacy single-item checkout ──────────────────────────────────────────────
export const checkout = createServerFn({ method: "POST" })
  .validator(CheckoutInputSchema)
  .handler(async ({ data }) => {
    const { verifyCsrf } = await import("../csrf.server");
    verifyCsrf();
    const { getSession } = await import("../auth.server");
    const session = await getSession();
    if (!session) throw new Error("Unauthorized: Please log in to complete your checkout.");

    const crop = await db.getCropById(data.cropId);
    if (!crop) throw new Error("Crop listing not found.");
    if (crop.quantityKg < data.quantityKg)
      throw new Error(
        `Insufficient stock: Only ${crop.quantityKg} kg of ${crop.name} is available.`,
      );

    const success = await db.updateCropStock(data.cropId, data.quantityKg);
    if (!success)
      throw new Error("Checkout failed: Stock updated by another transaction. Please try again.");

    const orderId = `FSL-${Math.floor(10000 + Math.random() * 90000)}`;
    const total = crop.pricePerKg * data.quantityKg;
    const order = await db.createOrder({
      id: orderId,
      crop: crop.name,
      qtyKg: data.quantityKg,
      total,
      buyer: session.name,
      city: "Bengaluru",
      farmer: `${crop.farmer} · ${crop.location}`,
    });

    return { success: true, orderId: order.id, message: `Order ${order.id} placed.` };
  });
