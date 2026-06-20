import { createServerFn } from "@tanstack/react-start";
import { db } from "../db";

export type AnalyticsInsight = {
  title: string;
  text: string;
};

export type AnalyticsData = {
  stats: {
    label: string;
    value: string;
    sub: string;
    key: string;
  }[];
  revenueTrend: { m: string; r: number }[];
  channelMix: { name: string; value: number }[];
  topCrops: { name: string; kg: number }[];
  aiInsights: AnalyticsInsight[];
};

export const getAnalytics = createServerFn({ method: "GET" }).handler(
  async (): Promise<AnalyticsData> => {
    const orders = await db.getOrders();
    const crops = await db.getCrops();

    // 1. Calculate stats from completed orders (status = "delivered")
    const completedOrders = orders.filter((o) => o.status === "delivered");
    const totalRev = completedOrders.reduce((sum, o) => sum + o.total, 0);
    const totalQty = completedOrders.reduce((sum, o) => sum + o.qtyKg, 0);
    const avgBasket = completedOrders.length > 0 ? Math.round(totalRev / completedOrders.length) : 0;

    // Repeat Buyers calculation: unique returning buyers / total buyers
    const buyerCounts: Record<string, number> = {};
    orders.forEach((o) => {
      buyerCounts[o.buyer] = (buyerCounts[o.buyer] || 0) + 1;
    });
    const totalBuyers = Object.keys(buyerCounts).length;
    const repeatBuyersCount = Object.values(buyerCounts).filter((c) => c > 1).length;
    const repeatBuyersPct = totalBuyers > 0 ? Math.round((repeatBuyersCount / totalBuyers) * 100) : 0;

    // Distinguish between retail and wholesale in completed orders
    let retailTotal = 0;
    let wholesaleTotal = 0;
    const cropSalesMap: Record<string, number> = {};

    for (const order of orders) {
      if (order.status === "delivered") {
        const matchedCrop = crops.find((c) => c.name.toLowerCase() === order.crop.toLowerCase());
        const isWholesale = matchedCrop ? matchedCrop.saleType === "wholesale" : order.qtyKg >= 10;

        if (isWholesale) {
          wholesaleTotal += order.total;
        } else {
          retailTotal += order.total;
        }

        // Group volume by crop for completed orders
        cropSalesMap[order.crop] = (cropSalesMap[order.crop] || 0) + order.qtyKg;
      }
    }

    const totalChannelRev = retailTotal + wholesaleTotal || 1;
    const retailPct = Math.round((retailTotal / totalChannelRev) * 100);
    const wholesalePct = 100 - retailPct;

    // Build stats array
    const stats = [
      {
        label: "Revenue",
        value: `₹${totalRev.toLocaleString("en-IN")}`,
        sub: "From completed orders",
        key: "revenue",
      },
      {
        label: "Orders",
        value: `${orders.length}`,
        sub: `${completedOrders.length} completed`,
        key: "orders",
      },
      {
        label: "Repeat buyers",
        value: `${repeatBuyersPct}%`,
        sub: `${repeatBuyersCount} returning buyers`,
        key: "repeat",
      },
      {
        label: "Avg basket",
        value: `₹${avgBasket}`,
        sub: "Per completed order",
        key: "avg_basket",
      },
    ];

    // Build top crops array
    const topCrops = Object.entries(cropSalesMap)
      .map(([name, kg]) => ({ name, kg }))
      .sort((a, b) => b.kg - a.kg)
      .slice(0, 5);

    // Dynamic Revenue Trend - group by month from actual completed orders
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyRevenueMap: Record<string, number> = {};

    orders.forEach((o) => {
      const date = o.createdAt ? new Date(o.createdAt) : new Date();
      const monthName = months[date.getMonth()];
      if (o.status === "delivered") {
        monthlyRevenueMap[monthName] = (monthlyRevenueMap[monthName] || 0) + o.total;
      } else {
        if (monthlyRevenueMap[monthName] === undefined) {
          monthlyRevenueMap[monthName] = 0;
        }
      }
    });

    const revenueTrend = Object.entries(monthlyRevenueMap)
      .map(([m, r]) => ({ m, r }))
      .sort((a, b) => months.indexOf(a.m) - months.indexOf(b.m));

    if (revenueTrend.length === 0) {
      const currentMonth = months[new Date().getMonth()];
      revenueTrend.push({ m: currentMonth, r: 0 });
    }

    const channelMix = [
      { name: "Retail", value: retailPct },
      { name: "Wholesale", value: wholesalePct },
    ];

    // Call Gemini for AI insights
    let aiInsights: AnalyticsInsight[] = [];
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      const summaryData = {
        totalRevenue: totalRev,
        totalOrders: orders.length,
        completedOrdersCount: completedOrders.length,
        retailPercentage: retailPct,
        wholesalePercentage: wholesalePct,
        repeatBuyerPercentage: repeatBuyersPct,
        topCrops: topCrops.map((c) => `${c.name} (${c.kg}kg)`).join(", "),
      };

      const payload = {
        contents: [
          {
            parts: [
              {
                text:
                  `Analyze this agricultural sales data for a farm: ${JSON.stringify(summaryData)}. ` +
                  "Generate exactly 3 actionable insights to increase farm profitability. " +
                  "Respond with a single JSON object containing a single key " +
                  '"insights" which is an array of objects. Each object in the array must contain ' +
                  'exactly these two keys: "title" (string, short and catchy) and "text" (string, the detailed insight). ' +
                  "Return ONLY the raw JSON object, no markdown, no other text.",
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
        },
      };

      let response;
      let responseBody;

      // Try gemini-1.5-flash first
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          responseBody = await response.json();
        }
      } catch (e) {
        console.warn("Gemini 1.5 Flash insights failed, trying 2.5 Flash...", e);
      }

      // Try gemini-2.5-flash
      if (!responseBody) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
          response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (response.ok) {
            responseBody = await response.json();
          }
        } catch (err) {
          console.error("Gemini 2.5 Flash insights failed:", err);
        }
      }

      if (responseBody) {
        try {
          const rawText = responseBody.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            let cleanText = rawText.trim();
            const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              cleanText = jsonMatch[0];
            }
            const parsed = JSON.parse(cleanText) as { insights: AnalyticsInsight[] };
            if (Array.isArray(parsed.insights)) {
              aiInsights = parsed.insights.slice(0, 3);
            }
          }
        } catch (err) {
          console.error("Failed to parse AI insights JSON:", err);
        }
      }
    }

    // Dynamic Rule-based Fallback insights if Gemini call fails or is not configured

    if (aiInsights.length === 0) {
      const topCropText = topCrops.length > 0 
        ? `${topCrops[0].name} is your leading crop by volume with ${topCrops[0].kg}kg sold. Optimize pricing to leverage this demand.` 
        : "Marketplace listings are active. Push completed sales to generate crop volume insights.";
      
      const channelText = retailPct > wholesalePct
        ? `Retail orders represent ${retailPct}% of revenue. Prioritize small-batch premium packaging and prompt delivery services.`
        : `Wholesale orders represent ${wholesalePct}% of revenue. Focus on securing B2B bulk contracts to guarantee stable seasonal income.`;

      aiInsights = [
        {
          title: "Optimize Lead Crop",
          text: topCropText,
        },
        {
          title: "Channel Performance",
          text: channelText,
        },
        {
          title: "Buyer Engagement",
          text: repeatBuyersPct > 30 
            ? `Strong buyer retention of ${repeatBuyersPct}%. Offer early-harvest access or priority booking to these repeat buyers.`
            : `Buyer retention is at ${repeatBuyersPct}%. Provide post-delivery follow-ups or bundle offers to turn single purchasers into repeat buyers.`,
        },
      ];
    }

    return {
      stats,
      revenueTrend,
      channelMix,
      topCrops,
      aiInsights,
    };
  },
);
