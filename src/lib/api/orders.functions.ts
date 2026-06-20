import { createServerFn } from "@tanstack/react-start";
import { db } from "../db";
import type { Order, OrderStatus } from "../fasal-orders";

// Helper to determine status and mock tracker details based on elapsed time (in milliseconds)
function getSimulatedStatus(createdAt: number): {
  status: OrderStatus;
  eta: string;
  driver?: { name: string; phone: string; vehicle: string };
} {
  const elapsed = Date.now() - createdAt;

  // 1. Placed: < 30 seconds
  if (elapsed < 30 * 1000) {
    return {
      status: "placed",
      eta: "Today, 6:30 PM",
    };
  }
  // 2. Accepted: 30s to 2 mins
  if (elapsed < 2 * 60 * 1000) {
    return {
      status: "accepted",
      eta: "Today, 6:30 PM",
    };
  }
  // 3. Harvested: 2 mins to 5 mins
  if (elapsed < 5 * 60 * 1000) {
    return {
      status: "harvested",
      eta: "Today, 6:30 PM",
    };
  }
  // 4. Dispatched: 5 mins to 10 mins
  if (elapsed < 10 * 60 * 1000) {
    return {
      status: "dispatched",
      eta: "Tomorrow, 11:00 AM",
      driver: { name: "Suresh M.", phone: "+91 98765 43210", vehicle: "KA-05 EV 4421" },
    };
  }
  // 5. Delivered: >= 10 mins
  return {
    status: "delivered",
    eta: "Delivered",
    driver: { name: "Suresh M.", phone: "+91 98765 43210", vehicle: "KA-05 EV 4421" },
  };
}

export const getOrders = createServerFn({ method: "GET" }).handler(async () => {
  const { getSession } = await import("../auth.server");
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized: Please log in to track your orders.");
  }

  // Get orders filtered by the buyer's name
  const rawOrders = await db.getOrdersByBuyer(session.name);

  // Apply real-time status simulation based on when the order was placed
  const simulatedOrders: Order[] = rawOrders.map((order) => {
    // If the order has a simulated timestamp (added in db layer)
    const createdAt = order.createdAt;
    if (createdAt) {
      const tracking = getSimulatedStatus(createdAt);
      return {
        ...order,
        status: tracking.status,
        eta: tracking.eta,
        driver: tracking.driver || order.driver,
      };
    }
    return order;
  });

  return simulatedOrders;
});
