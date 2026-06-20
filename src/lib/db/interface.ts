import type { Crop } from "../fasal-data";
import type { Order, OrderStatus } from "../fasal-orders";

export interface DatabaseService {
  getCrops(): Promise<Crop[]>;
  getCropById(id: string): Promise<Crop | null>;
  updateCropStock(id: string, quantityToSubtract: number): Promise<boolean>;
  getOrders(): Promise<Order[]>;
  getOrdersByBuyer(buyerName: string): Promise<Order[]>;
  createOrder(order: Omit<Order, "placedAt" | "eta" | "status">): Promise<Order>;
  deleteCrop(id: string): Promise<boolean>;
  createCrop(crop: Omit<Crop, "id">): Promise<Crop>;
  updateCrop(id: string, crop: Partial<Omit<Crop, "id">>): Promise<Crop | null>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<boolean>;
}
