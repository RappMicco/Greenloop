import PickupRequest from "../../models/pickupRequestModel.js";
import Collector from "../../models/collectorModel.js";
import Truck from "../../models/truckModel.js";
import Payment from "../../models/paymentModel.js";
import Resident from "../../models/residentModel.js"; // ADDED: needed for payment adoption rate
import openai from "../../configs/openai.js"; // ADDED: for future use if we want to generate insights using LLM

const isLGU = (req) => req.user?.role === "lgu";

const getBillingMonth = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

const getMonthRange = () => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const endOfMonth = new Date();
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);
  endOfMonth.setDate(0);
  endOfMonth.setHours(23, 59, 59, 999);

  return { startOfMonth, endOfMonth };
};

const buildInsightPrompt = ({ metrics, ruleFlags }) => {
  return `
You are an operations insights assistant for a local government waste collection system called GreenLoop.

Your task is to interpret the provided analytics facts and rule-based flags.
Use only the provided metrics and flags.
Do not invent numbers.
Do not contradict the provided data.
Keep the response concise, practical, and suitable for LGU administrators.

Return your answer in valid JSON with this exact structure:
{
  "summary": "short paragraph",
  "keyInsights": ["insight 1", "insight 2", "insight 3"],
  "risks": ["risk 1", "risk 2"],
  "recommendedActions": ["action 1", "action 2", "action 3"]
}

Metrics:
${JSON.stringify(metrics, null, 2)}

Rule Flags:
${JSON.stringify(ruleFlags, null, 2)}
`;
};

export const getRuleGuidedInsights = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const billingMonth = getBillingMonth();
    const { startOfMonth, endOfMonth } = getMonthRange();

    const [
      totalRequests,
      pendingRequests,
      assignedRequests,
      enRouteRequests,
      completedRequests,
      overdueRequests,
      totalTrucks,
      inUseTrucks,
      paidPaymentsThisMonth,
      totalResidents, // ADDED: total registered residents for adoption rate
    ] = await Promise.all([
      PickupRequest.countDocuments(),
      PickupRequest.countDocuments({ status: "pending" }),
      PickupRequest.countDocuments({ status: "assigned" }),
      PickupRequest.countDocuments({ status: "en_route" }),
      PickupRequest.countDocuments({ status: "completed" }),
      PickupRequest.countDocuments({
        preferredPickupDate: { $lt: new Date() },
        status: { $in: ["pending", "assigned", "en_route"] },
      }),
      Truck.countDocuments(),
      Truck.countDocuments({ status: "in_use" }),
      Payment.find({
        billingMonth,
        status: "paid",
      }).select("resident amount"),
      Resident.countDocuments(), // ADDED
    ]);

    const completionRate =
      totalRequests > 0 ? (completedRequests / totalRequests) * 100 : 0;

    const truckUtilizationRate =
      totalTrucks > 0 ? (inUseTrucks / totalTrucks) * 100 : 0;

    const paidResidentsThisMonth = new Set(
      paidPaymentsThisMonth
        .filter((payment) => payment.resident)
        .map((payment) => payment.resident.toString())
    ).size;

    const revenueThisMonth = paidPaymentsThisMonth.reduce(
      (sum, payment) => sum + (payment.amount || 0),
      0
    );

    // ADDED: payment adoption rate based on total registered residents
    const paymentAdoptionRate =
      totalResidents > 0
        ? (paidResidentsThisMonth / totalResidents) * 100
        : 0;

    const paidResidentIdsThisMonth = [
      ...new Set(
        paidPaymentsThisMonth
          .filter((payment) => payment.resident)
          .map((payment) => payment.resident.toString())
      ),
    ];

    const priorityRequestsThisMonth = await PickupRequest.countDocuments({
      resident: { $in: paidResidentIdsThisMonth },
      createdAt: {
        $gte: startOfMonth,
        $lte: endOfMonth,
      },
    });

    const ruleFlags = [];

    if (pendingRequests >= 10) {
      ruleFlags.push("High pending backlog");
    }

    if (overdueRequests >= 5) {
      ruleFlags.push("Overdue pickups need urgent attention");
    }

    if (completionRate < 60) {
      ruleFlags.push("Low completion rate");
    }

    if (truckUtilizationRate > 85) {
      ruleFlags.push("Truck utilization is very high");
    }

    // CHANGED: payment adoption is now based on percentage, not fixed count
    if (paymentAdoptionRate === 0) {
      ruleFlags.push("No payment adoption yet");
    } else if (paymentAdoptionRate < 30) {
      ruleFlags.push("Low payment adoption");
    } else if (paymentAdoptionRate < 70) {
      ruleFlags.push("Moderate payment adoption");
    } else {
      ruleFlags.push("Strong payment adoption");
    }

    if (priorityRequestsThisMonth > pendingRequests && pendingRequests > 0) {
      ruleFlags.push("Priority demand is significant");
    }

    //============================================
    // AI-POWERED INSIGHTS GENERATION
    const metrics = {
      billingMonth,
      totalRequests,
      pendingRequests,
      assignedRequests,
      enRouteRequests,
      completedRequests,
      overdueRequests,
      completionRate: Number(completionRate.toFixed(2)),
      totalTrucks,
      inUseTrucks,
      truckUtilizationRate: Number(truckUtilizationRate.toFixed(2)),
      totalResidents,
      paidResidentsThisMonth,
      paymentAdoptionRate: Number(paymentAdoptionRate.toFixed(2)),
      priorityRequestsThisMonth,
      revenueThisMonth,
    };

    let aiInsights = {
      summary: "AI insights are currently unavailable.",
      keyInsights: [],
      risks: [],
      recommendedActions: [],
    };

    try {
      const prompt = buildInsightPrompt({ metrics, ruleFlags });

      const response = await openai.responses.create({
        model: "gpt-4.1-mini",
        input: prompt,
        temperature: 0.3, // makes output more consistent
        text: {
          format: {
            type: "json_schema",
            name: "greenloop_ai_insights",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                summary: {
                  type: "string",
                },
                keyInsights: {
                  type: "array",
                  items: { type: "string" },
                },
                risks: {
                  type: "array",
                  items: { type: "string" },
                },
                recommendedActions: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: [
                "summary",
                "keyInsights",
                "risks",
                "recommendedActions",
              ],
            },
          },
        },
      });

      // ADDED: safely read model output from supported response shapes
      const rawOutput =
        response.output_text?.trim() ||
        response.output?.[0]?.content?.[0]?.text?.trim();

      if (rawOutput) {
        try {
          // ADDED: remove markdown code fences just in case model wraps JSON in ```json
          const cleanedOutput = rawOutput
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();

          aiInsights = JSON.parse(cleanedOutput);
        } catch {
          aiInsights = {
            summary: rawOutput,
            keyInsights: [],
            risks: [],
            recommendedActions: [],
          };
        }
      }
    } catch (aiError) {
      console.error("AI insight generation failed:", aiError);
    }

    //============================================

    return res.status(200).json({
      success: true,
      data: {
        metrics,
        ruleFlags,
        aiInsights,
      },
    });
  } catch (error) {
    console.error("Error generating rule-guided insights:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};