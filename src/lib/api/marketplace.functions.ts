import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { db } from "../db";
import { type Crop } from "../fasal-data";

import tomato from "@/assets/crop-tomato.jpg";
import mango from "@/assets/crop-mango.jpg";
import onion from "@/assets/crop-onion.jpg";
import carrot from "@/assets/crop-carrot.jpg";
import rice from "@/assets/crop-rice.jpg";
import chilli from "@/assets/crop-chilli.jpg";
import potato from "@/assets/crop-potato.jpg";

// New PNG images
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

/**
 * Country-Specific Crop Library (India, US, UK, Australia)
 * Maps common regional vegetables, fruits, grains, and spices to the closest matching visual asset.
 */
function guessCropImage(name: string, category?: string): string {
  const lower = name.toLowerCase();

  // Explicit new items first
  if (lower.includes("karela") || lower.includes("bitter gourd")) {
    return karela;
  }
  if (lower.includes("ginger") || lower.includes("adrak")) {
    return ginger;
  }
  if (lower.includes("garlic") || lower.includes("lehsun")) {
    return garlic;
  }
  if (lower.includes("pomegranate") || lower.includes("anaar")) {
    return pomegranate;
  }
  if (lower.includes("papaya")) {
    return papaya;
  }
  if (lower.includes("cauliflower") || lower.includes("gobi") || lower.includes("gobhi")) {
    return cauliflower;
  }
  if (lower.includes("wheat")) {
    return wheat;
  }
  if (lower.includes("millet") || lower.includes("bajra") || lower.includes("ragi")) {
    return millet;
  }
  if (
    lower.includes("dal") ||
    lower.includes("lentil") ||
    lower.includes("pulse") ||
    lower.includes("chickpea") ||
    lower.includes("chana")
  ) {
    return dal;
  }
  if (lower.includes("turmeric") || lower.includes("haldi")) {
    return turmeric;
  }
  if (lower.includes("zucchini")) {
    return zucchini;
  }
  if (lower.includes("bell pepper") || lower.includes("capsicum")) {
    return bellpepper;
  }
  if (lower.includes("avocado")) {
    return avocado;
  }

  // Spices, chillies, and heat crops (Global / India / US / Aus / UK)
  if (
    lower.includes("chilli") ||
    lower.includes("chili") ||
    lower.includes("pepper") ||
    lower.includes("jalapeno") ||
    lower.includes("habanero") ||
    lower.includes("paprika") ||
    lower.includes("spices") ||
    lower.includes("cardamom") ||
    lower.includes("dhania") ||
    lower.includes("coriander")
  ) {
    return chilli;
  }

  // Okra / Bhindi
  if (lower.includes("okra") || lower.includes("bhindi")) {
    return okra;
  }

  // Spinach / Palak
  if (lower.includes("spinach") || lower.includes("palak")) {
    return spinach;
  }

  // Brinjal / Aubergine / Eggplant
  if (
    lower.includes("brinjal") ||
    lower.includes("baingan") ||
    lower.includes("eggplant") ||
    lower.includes("aubergine")
  ) {
    return brinjal;
  }

  // Bananas / Kela
  if (lower.includes("banana") || lower.includes("kela")) {
    return banana;
  }

  // Broccoli
  if (lower.includes("broccoli")) {
    return broccoli;
  }

  // Strawberries
  if (lower.includes("strawberry") || lower.includes("strawberries")) {
    return strawberry;
  }

  // Tomatoes & fleshy aubergines/squashes (Global / India / US / Aus)
  if (
    lower.includes("tomato") ||
    lower.includes("pumpkin") ||
    lower.includes("squash")
  ) {
    return tomato;
  }

  // Mangoes & tree fruits (India - Mango/Banana/Papaya/Guava/Pomegranate/Coconut, US - Apple/Grape/Strawberry/Blueberry/Peach/Orange/Cherry, UK - Pear/Plum/Blackberry/Raspberry, Aus - Mandarin/Kiwi/Mandarin/Macadamia)
  if (
    lower.includes("mango") ||
    lower.includes("apple") ||
    lower.includes("peach") ||
    lower.includes("nectarine") ||
    lower.includes("plum") ||
    lower.includes("orange") ||
    lower.includes("mandarin") ||
    lower.includes("kiwi") ||
    lower.includes("lemon") ||
    lower.includes("lime") ||
    lower.includes("guava") ||
    lower.includes("pear") ||
    lower.includes("cherry") ||
    lower.includes("berry") ||
    lower.includes("blueberry") ||
    lower.includes("blackberry") ||
    lower.includes("raspberry") ||
    lower.includes("grape") ||
    lower.includes("coconut") ||
    lower.includes("apricot") ||
    lower.includes("fig") ||
    lower.includes("melon") ||
    lower.includes("watermelon") ||
    lower.includes("macadamia")
  ) {
    return mango;
  }

  // Carrots & taproots (Global / India - Muli, US, UK - Parsnip/Beetroot, Aus - Beetroot)
  if (
    lower.includes("carrot") ||
    lower.includes("parsnip") ||
    lower.includes("beetroot") ||
    lower.includes("radish") ||
    lower.includes("muli")
  ) {
    return carrot;
  }

  // Onions & bulbs (Global / India - Pyaz, US, UK - Leek/Turnip/Shallot)
  if (
    lower.includes("onion") ||
    lower.includes("shallot") ||
    lower.includes("leek") ||
    lower.includes("turnip") ||
    lower.includes("beet") ||
    lower.includes("pyaz")
  ) {
    return onion;
  }

  // Potatoes & tubers/leafy greens/brassicas (India - Bhindi/Gobhi/Palak/Alloo, US - Zucchini/Celery/Asparagus, UK - Brussels Sprouts/Peas, Aus - Sweet Potato/Pumpkin)
  if (
    lower.includes("potato") ||
    lower.includes("alloo") ||
    lower.includes("yam") ||
    lower.includes("sweet potato") ||
    lower.includes("kumara") ||
    lower.includes("cabbage") ||
    lower.includes("brussels sprout") ||
    lower.includes("lettuce") ||
    lower.includes("celery") ||
    lower.includes("cucumber") ||
    lower.includes("asparagus") ||
    lower.includes("pea") ||
    lower.includes("bean") ||
    lower.includes("brussels sprouts")
  ) {
    return potato;
  }

  // Grains & pulses (India - Rice/Wheat/Millet/Dal/Chana, US - Corn/Oats/Soybean, UK - Barley, Aus - Sorghum/Canola)
  if (
    lower.includes("rice") ||
    lower.includes("basmati") ||
    lower.includes("barley") ||
    lower.includes("oat") ||
    lower.includes("corn") ||
    lower.includes("maize") ||
    lower.includes("sorghum") ||
    lower.includes("rye") ||
    lower.includes("canola") ||
    lower.includes("soy") ||
    lower.includes("grain")
  ) {
    return rice;
  }

  // Category fallback if name has no mapping keywords
  if (category === "spice") return chilli;
  if (category === "fruit") return mango;
  if (category === "grain") return rice;
  if (category === "vegetable") return potato;

  return rice;
}

export const getMarketplaceCrops = createServerFn({ method: "GET" })
  .handler(async (): Promise<Crop[]> => {
    const crops = await db.getCrops();
    return crops.map((c) => ({
      ...c,
      image: guessCropImage(c.name, c.category),
    }));
  });

export const deleteListing = createServerFn({ method: "POST" })
  .validator(z.object({ cropId: z.string() }))
  .handler(async ({ data }) => {
    const { verifyCsrf } = await import("../csrf.server");
    verifyCsrf();
    return db.deleteCrop(data.cropId);
  });

export const createListing = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string(),
      qtyKg: z.number(),
      pricePerKg: z.number(),
      category: z.enum(["vegetable", "fruit", "grain", "spice"]),
      saleType: z.enum(["retail", "wholesale"]),
      location: z.string(),
    })
  )
  .handler(async ({ data }) => {
    const { verifyCsrf } = await import("../csrf.server");
    verifyCsrf();

    const { getSession } = await import("../auth.server");
    const session = await getSession();
    const farmerName = session?.name ?? "Demo Farmer";

    const image = guessCropImage(data.name, data.category);

    return db.createCrop({
      name: data.name,
      quantityKg: data.qtyKg,
      pricePerKg: data.pricePerKg,
      category: data.category,
      saleType: data.saleType,
      location: data.location,
      image,
      farmer: farmerName,
      organic: true,
    });
  });

export const updateListing = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string(),
      name: z.string(),
      qtyKg: z.number(),
      pricePerKg: z.number(),
      category: z.enum(["vegetable", "fruit", "grain", "spice"]),
      saleType: z.enum(["retail", "wholesale"]),
      location: z.string(),
    })
  )
  .handler(async ({ data }) => {
    const { verifyCsrf } = await import("../csrf.server");
    verifyCsrf();

    const image = guessCropImage(data.name, data.category);

    return db.updateCrop(data.id, {
      name: data.name,
      quantityKg: data.qtyKg,
      pricePerKg: data.pricePerKg,
      category: data.category,
      saleType: data.saleType,
      location: data.location,
      image,
    });
  });