import type { DatabaseService } from "./interface";
import { CROPS } from "../fasal-data";
import { ORDERS } from "../fasal-orders";
import type { Crop } from "../fasal-data";
import type { Order, OrderStatus } from "../fasal-orders";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const CROPS_FILE_PATH = path.join(process.cwd(), "src", "lib", "db", "crops.json");
const ORDERS_FILE_PATH = path.join(process.cwd(), "src", "lib", "db", "orders.json");

function loadCrops(): Crop[] {
  try {
    if (fs.existsSync(CROPS_FILE_PATH)) {
      const data = fs.readFileSync(CROPS_FILE_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading crops.json, falling back to seed:", err);
  }

  // Seed default CROPS if file does not exist
  try {
    const dir = path.dirname(CROPS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CROPS_FILE_PATH, JSON.stringify(CROPS, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing seeded crops to crops.json:", err);
  }
  return [...CROPS];
}

function loadOrders(): Order[] {
  try {
    if (fs.existsSync(ORDERS_FILE_PATH)) {
      const data = fs.readFileSync(ORDERS_FILE_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading orders.json, falling back to seed:", err);
  }

  // Seed default ORDERS with simulated creation offsets if file does not exist
  const seedOrders = [...ORDERS].map((o) => {
    let ageOffset = 0;
    if (o.status === "delivered") {
      ageOffset = 15 * 60 * 1000; // 15 mins ago
    } else if (o.status === "dispatched") {
      ageOffset = 6 * 60 * 1000; // 6 mins ago
    } else if (o.status === "harvested") {
      ageOffset = 3 * 60 * 1000; // 3 mins ago
    } else if (o.status === "accepted") {
      ageOffset = 1 * 60 * 1000; // 1 min ago
    }
    return {
      ...o,
      createdAt: Date.now() - ageOffset,
    } as Order;
  });

  try {
    const dir = path.dirname(ORDERS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(ORDERS_FILE_PATH, JSON.stringify(seedOrders, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing seeded orders to orders.json:", err);
  }
  return seedOrders;
}

const cropsState: Crop[] = loadCrops();
const ordersState: Order[] = loadOrders();

function saveCrops() {
  try {
    fs.writeFileSync(CROPS_FILE_PATH, JSON.stringify(cropsState, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving crops to JSON:", err);
  }
}

function saveOrders() {
  try {
    fs.writeFileSync(ORDERS_FILE_PATH, JSON.stringify(ordersState, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving orders to JSON:", err);
  }
}

export class MemoryDatabaseService implements DatabaseService {
  async getCrops(): Promise<Crop[]> {
    return cropsState;
  }

  async getCropById(id: string): Promise<Crop | null> {
    const crop = cropsState.find((c) => c.id === id);
    return crop || null;
  }

  async updateCropStock(id: string, quantityToSubtract: number): Promise<boolean> {
    const crop = cropsState.find((c) => c.id === id);
    if (!crop || crop.quantityKg < quantityToSubtract) {
      return false;
    }
    crop.quantityKg -= quantityToSubtract;
    saveCrops();
    return true;
  }

  async getOrders(): Promise<Order[]> {
    return ordersState;
  }

  async getOrdersByBuyer(buyerName: string): Promise<Order[]> {
    return ordersState.filter(
      (o) =>
        o.buyer.toLowerCase() === buyerName.toLowerCase() ||
        // Seed demo orders tagged "You" are shown to the demo buyer (Priya Sharma)
        (o.buyer === "You" && buyerName === "Priya Sharma"),
    );
  }

  async createOrder(orderInput: Omit<Order, "placedAt" | "eta" | "status">): Promise<Order> {
    const newOrder: Order = {
      ...orderInput,
      status: "placed",
      placedAt: "Just now",
      eta: "Today, 6:30 PM",
      createdAt: Date.now(),
    };
    ordersState.unshift(newOrder);
    saveOrders();
    return newOrder;
  }

  async createCrop(crop: Omit<Crop, "id">): Promise<Crop> {
    const newCrop: Crop = {
      ...crop,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    cropsState.unshift(newCrop);
    saveCrops();
    return newCrop;
  }

  async deleteCrop(id: string): Promise<boolean> {
    const idx = cropsState.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    cropsState.splice(idx, 1);
    saveCrops();
    return true;
  }

  async updateCrop(id: string, cropData: Partial<Omit<Crop, "id">>): Promise<Crop | null> {
    const crop = cropsState.find((c) => c.id === id);
    if (!crop) return null;
    Object.assign(crop, cropData);
    saveCrops();
    return crop;
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<boolean> {
    const order = ordersState.find((o) => o.id === id);
    if (!order) return false;
    order.status = status;
    // Remove the simulated timestamp if manual update is done,
    // so the status doesn't get overridden by elapsed time simulations.
    delete order.createdAt;
    saveOrders();
    return true;
  }
}
