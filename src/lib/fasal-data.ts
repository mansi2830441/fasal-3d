import tomato from "@/assets/crop-tomato.jpg";
import onion from "@/assets/crop-onion.jpg";
import carrot from "@/assets/crop-carrot.jpg";
import mango from "@/assets/crop-mango.jpg";
import chilli from "@/assets/crop-chilli.jpg";
import potato from "@/assets/crop-potato.jpg";
import rice from "@/assets/crop-rice.jpg";

// Custom generated PNG images for expanded crop types
import okra from "@/assets/crop-okra.png";
import spinach from "@/assets/crop-spinach.png";
import brinjal from "@/assets/crop-brinjal.png";
import banana from "@/assets/crop-banana.png";
import broccoli from "@/assets/crop-broccoli.png";
import strawberry from "@/assets/crop-strawberry.png";
import karela from "@/assets/crop-karela.png";
import ginger from "@/assets/crop-ginger.png";
import garlic from "@/assets/crop-garlic.png";
import pomegranate from "@/assets/crop-pomegranate.png";
import papaya from "@/assets/crop-papaya.png";
import cauliflower from "@/assets/crop-cauliflower.png";
import wheat from "@/assets/crop-wheat.png";
import millet from "@/assets/crop-millet.png";
import dal from "@/assets/crop-dal.png";
import turmeric from "@/assets/crop-turmeric.png";
import zucchini from "@/assets/crop-zucchini.png";
import bellpepper from "@/assets/crop-bellpepper.png";
import avocado from "@/assets/crop-avocado.png";

export type Crop = {
  id: string;
  name: string;
  category: "vegetable" | "fruit" | "grain" | "spice";
  pricePerKg: number;
  quantityKg: number;
  saleType: "retail" | "wholesale";
  farmer: string;
  location: string;
  image: string;
  organic?: boolean;
};

export const CROPS: Crop[] = [
  {
    id: "1",
    name: "Vine Tomatoes",
    category: "vegetable",
    pricePerKg: 42,
    quantityKg: 120,
    saleType: "retail",
    farmer: "Ravi Kumar",
    location: "Kolar, KA",
    image: tomato,
    organic: true,
  },
  {
    id: "2",
    name: "Alphonso Mangoes",
    category: "fruit",
    pricePerKg: 280,
    quantityKg: 45,
    saleType: "retail",
    farmer: "Sunita Patil",
    location: "Ratnagiri, MH",
    image: mango,
    organic: true,
  },
  {
    id: "3",
    name: "Red Onions",
    category: "vegetable",
    pricePerKg: 28,
    quantityKg: 800,
    saleType: "wholesale",
    farmer: "Lakshmi Devi",
    location: "Nashik, MH",
    image: onion,
  },
  {
    id: "4",
    name: "Baby Carrots",
    category: "vegetable",
    pricePerKg: 60,
    quantityKg: 80,
    saleType: "retail",
    farmer: "Arjun Reddy",
    location: "Ooty, TN",
    image: carrot,
    organic: true,
  },
  {
    id: "5",
    name: "Green Chillies",
    category: "spice",
    pricePerKg: 55,
    quantityKg: 30,
    saleType: "retail",
    farmer: "Meera Joshi",
    location: "Guntur, AP",
    image: chilli,
  },
  {
    id: "6",
    name: "New Potatoes",
    category: "vegetable",
    pricePerKg: 22,
    quantityKg: 1200,
    saleType: "wholesale",
    farmer: "Harpreet Singh",
    location: "Jalandhar, PB",
    image: potato,
  },
  {
    id: "7",
    name: "Basmati Rice",
    category: "grain",
    pricePerKg: 95,
    quantityKg: 500,
    saleType: "wholesale",
    farmer: "Vikram Yadav",
    location: "Karnal, HR",
    image: rice,
    organic: true,
  },
  {
    id: "8",
    name: "Heirloom Tomatoes",
    category: "vegetable",
    pricePerKg: 65,
    quantityKg: 40,
    saleType: "retail",
    farmer: "Anjali Nair",
    location: "Wayanad, KL",
    image: tomato,
    organic: true,
  },
  // --- Expanded Indian Vegetables ---
  {
    id: "9",
    name: "Fresh Bhindi (Okra)",
    category: "vegetable",
    pricePerKg: 38,
    quantityKg: 150,
    saleType: "retail",
    farmer: "Ravi Kumar",
    location: "Kolar, KA",
    image: okra,
    organic: true,
  },
  {
    id: "10",
    name: "Organic Palak (Spinach)",
    category: "vegetable",
    pricePerKg: 20,
    quantityKg: 100,
    saleType: "retail",
    farmer: "Lakshmi Devi",
    location: "Nashik, MH",
    image: spinach,
    organic: true,
  },
  {
    id: "11",
    name: "Gobi (Cauliflower)",
    category: "vegetable",
    pricePerKg: 35,
    quantityKg: 200,
    saleType: "retail",
    farmer: "Harpreet Singh",
    location: "Jalandhar, PB",
    image: cauliflower,
  },
  {
    id: "12",
    name: "Karela (Bitter Gourd)",
    category: "vegetable",
    pricePerKg: 40,
    quantityKg: 90,
    saleType: "retail",
    farmer: "Ravi Kumar",
    location: "Kolar, KA",
    image: karela,
  },
  {
    id: "13",
    name: "Baingan (Brinjal/Eggplant)",
    category: "vegetable",
    pricePerKg: 30,
    quantityKg: 250,
    saleType: "wholesale",
    farmer: "Lakshmi Devi",
    location: "Nashik, MH",
    image: brinjal,
  },
  // --- Expanded Indian Fruits ---
  {
    id: "14",
    name: "Cavendish Bananas",
    category: "fruit",
    pricePerKg: 50,
    quantityKg: 300,
    saleType: "retail",
    farmer: "Sunita Patil",
    location: "Ratnagiri, MH",
    image: banana,
  },
  {
    id: "15",
    name: "Kashmiri Pomegranates (Anaar)",
    category: "fruit",
    pricePerKg: 180,
    quantityKg: 120,
    saleType: "retail",
    farmer: "Anjali Nair",
    location: "Wayanad, KL",
    image: pomegranate,
    organic: true,
  },
  {
    id: "16",
    name: "Fresh Papaya",
    category: "fruit",
    pricePerKg: 45,
    quantityKg: 180,
    saleType: "retail",
    farmer: "Sunita Patil",
    location: "Ratnagiri, MH",
    image: papaya,
  },
  // --- Expanded Grains ---
  {
    id: "17",
    name: "Sharbati Wheat",
    category: "grain",
    pricePerKg: 48,
    quantityKg: 2000,
    saleType: "wholesale",
    farmer: "Vikram Yadav",
    location: "Karnal, HR",
    image: wheat,
  },
  {
    id: "18",
    name: "Organic Pearl Millet (Bajra)",
    category: "grain",
    pricePerKg: 35,
    quantityKg: 800,
    saleType: "wholesale",
    farmer: "Vikram Yadav",
    location: "Karnal, HR",
    image: millet,
    organic: true,
  },
  {
    id: "19",
    name: "Finger Millet (Ragi)",
    category: "grain",
    pricePerKg: 42,
    quantityKg: 600,
    saleType: "wholesale",
    farmer: "Ravi Kumar",
    location: "Kolar, KA",
    image: millet,
    organic: true,
  },
  {
    id: "20",
    name: "Yellow Toor Dal",
    category: "grain",
    pricePerKg: 120,
    quantityKg: 400,
    saleType: "retail",
    farmer: "Harpreet Singh",
    location: "Jalandhar, PB",
    image: dal,
  },
  // --- Expanded Spices ---
  {
    id: "21",
    name: "Fresh Ginger (Adrak)",
    category: "spice",
    pricePerKg: 120,
    quantityKg: 100,
    saleType: "retail",
    farmer: "Meera Joshi",
    location: "Guntur, AP",
    image: ginger,
  },
  {
    id: "22",
    name: "Garlic Bulbs (Lehsun)",
    category: "spice",
    pricePerKg: 140,
    quantityKg: 150,
    saleType: "retail",
    farmer: "Meera Joshi",
    location: "Guntur, AP",
    image: garlic,
  },
  {
    id: "23",
    name: "Turmeric Rhizomes (Haldi)",
    category: "spice",
    pricePerKg: 90,
    quantityKg: 80,
    saleType: "retail",
    farmer: "Anjali Nair",
    location: "Wayanad, KL",
    image: turmeric,
    organic: true,
  },
  // --- Exotic Crops (Consumed Daily in India) ---
  {
    id: "24",
    name: "Organic Broccoli",
    category: "vegetable",
    pricePerKg: 120,
    quantityKg: 50,
    saleType: "retail",
    farmer: "Arjun Reddy",
    location: "Ooty, TN",
    image: broccoli,
    organic: true,
  },
  {
    id: "25",
    name: "Yellow Zucchini",
    category: "vegetable",
    pricePerKg: 90,
    quantityKg: 60,
    saleType: "retail",
    farmer: "Arjun Reddy",
    location: "Ooty, TN",
    image: zucchini,
  },
  {
    id: "26",
    name: "Red & Yellow Bell Peppers",
    category: "vegetable",
    pricePerKg: 110,
    quantityKg: 120,
    saleType: "retail",
    farmer: "Arjun Reddy",
    location: "Ooty, TN",
    image: bellpepper,
    organic: true,
  },
  {
    id: "27",
    name: "Hass Avocadoes",
    category: "fruit",
    pricePerKg: 320,
    quantityKg: 40,
    saleType: "retail",
    farmer: "Sunita Patil",
    location: "Ratnagiri, MH",
    image: avocado,
    organic: true,
  },
  {
    id: "28",
    name: "Sweet Strawberries",
    category: "fruit",
    pricePerKg: 250,
    quantityKg: 60,
    saleType: "retail",
    farmer: "Arjun Reddy",
    location: "Ooty, TN",
    image: strawberry,
  },
];

export const CATEGORIES = [
  { id: "all", label: "All harvest", emoji: "🌾" },
  { id: "vegetable", label: "Vegetables", emoji: "🥦" },
  { id: "fruit", label: "Fruits", emoji: "🥭" },
  { id: "grain", label: "Grains", emoji: "🌾" },
  { id: "spice", label: "Spices", emoji: "🌶️" },
] as const;

export const FARMER_LISTINGS: Crop[] = [CROPS[0], CROPS[3], CROPS[7]];
