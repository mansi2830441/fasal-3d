export type OrderStatus = "placed" | "accepted" | "harvested" | "dispatched" | "delivered";

export type Order = {
  id: string;
  crop: string;
  qtyKg: number;
  total: number;
  buyer: string;
  city: string;
  placedAt: string;
  eta: string;
  status: OrderStatus;
  farmer: string;
  driver?: { name: string; phone: string; vehicle: string };
  createdAt?: number;
};

export const ORDER_STEPS: { key: OrderStatus; label: string; hint: string }[] = [
  { key: "placed", label: "Order placed", hint: "Confirmed with farmer" },
  { key: "accepted", label: "Accepted", hint: "Farmer accepted order" },
  { key: "harvested", label: "Harvested", hint: "Hand-picked & weighed" },
  { key: "dispatched", label: "Dispatched", hint: "On the road to your hub" },
  { key: "delivered", label: "Delivered", hint: "Enjoy the harvest" },
];

export const ORDERS: Order[] = [
  {
    id: "FSL-10241",
    crop: "Vine Tomatoes",
    qtyKg: 5,
    total: 210,
    buyer: "You",
    city: "Bengaluru",
    placedAt: "Today, 7:42 AM",
    eta: "Today, 6:30 PM",
    status: "dispatched",
    farmer: "Ravi Kumar · Kolar",
    driver: { name: "Suresh M.", phone: "+91 98••• 21", vehicle: "KA-05 EV 4421" },
  },
  {
    id: "FSL-10238",
    crop: "Alphonso Mangoes",
    qtyKg: 2,
    total: 560,
    buyer: "You",
    city: "Bengaluru",
    placedAt: "Yesterday, 4:10 PM",
    eta: "Tomorrow, 11:00 AM",
    status: "dispatched",
    farmer: "Sunita Patil · Ratnagiri",
  },
  {
    id: "FSL-10230",
    crop: "Basmati Rice",
    qtyKg: 10,
    total: 950,
    buyer: "You",
    city: "Bengaluru",
    placedAt: "3 days ago",
    eta: "Delivered",
    status: "delivered",
    farmer: "Vikram Yadav · Karnal",
  },
  {
    id: "FSL-10228",
    crop: "Baby Carrots",
    qtyKg: 3,
    total: 180,
    buyer: "You",
    city: "Bengaluru",
    placedAt: "3 days ago",
    eta: "Tomorrow, 9:00 AM",
    status: "harvested",
    farmer: "Arjun Reddy · Ooty",
  },
];
