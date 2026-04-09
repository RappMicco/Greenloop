import Payment from "../models/paymentModel.js";
import Resident from "../models/residentModel.js";

// ADDED: helper to format current billing month as YYYY-MM
const getBillingMonth = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

// ADDED: helper to compute expiry 30 days after payment date
const getExpiryDate = (paidAt) => {
  const expiresAt = new Date(paidAt);
  expiresAt.setDate(expiresAt.getDate() + 30);
  return expiresAt;
};

// ADDED: helper to safely get active expiry date from a payment
// Uses expiresAt if available, otherwise falls back to paidAt + 30 days
const getEffectiveExpiryDate = (payment) => {
  if (!payment) return null;

  if (payment.expiresAt) {
    return new Date(payment.expiresAt);
  }

  if (payment.paidAt) {
    return getExpiryDate(payment.paidAt);
  }

  return null;
};

// ADDED: create PayMongo payment link for the current billing month
export const createPaymentLink = async (req, res) => {
  try {
    // ADDED: safely support either req.user._id or req.user.id from auth middleware
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // ADDED: find the resident profile connected to the logged-in user
    const resident = await Resident.findOne({ user: userId });

    if (!resident) {
      return res.status(404).json({
        success: false,
        message: "Resident profile not found",
      });
    }

    // ADDED: current billing month for MVP monthly payment
    const billingMonth = getBillingMonth();

    // ADDED: fixed MVP monthly fee
    const amount = 100;

    // ADDED: get the latest successful payment for this resident
    // IMPORTANT: payment validity is now based on expiresAt / paidAt + 30 days,
    // not only on billingMonth
    const latestPaidPayment = await Payment.findOne({
      resident: resident._id,
      status: "paid",
    }).sort({ paidAt: -1, createdAt: -1 });

    // ADDED: check if latest paid payment is still active
    const now = new Date();
    const latestPaidExpiry = getEffectiveExpiryDate(latestPaidPayment);

    if (latestPaidExpiry && latestPaidExpiry > now) {
      return res.status(400).json({
        success: false,
        message: "Your payment is still active",
        payment: latestPaidPayment,
        paidAt: latestPaidPayment.paidAt || null,
        expiresAt: latestPaidExpiry,
      });
    }

    // ADDED: check if there is already a payment record for this resident this month
    const existingPayment = await Payment.findOne({
      resident: resident._id,
      billingMonth,
    });

    // ADDED: block if this month is already paid
    // NOTE: this is kept for safety/history, but active status is primarily based on expiresAt
    if (existingPayment && existingPayment.status === "paid") {
      const existingExpiry = getEffectiveExpiryDate(existingPayment);

      // ADDED: if somehow current month record is already paid and still active, block new link
      if (existingExpiry && existingExpiry > now) {
        return res.status(400).json({
          success: false,
          message: "Payment is already active",
          payment: existingPayment,
          paidAt: existingPayment.paidAt || null,
          expiresAt: existingExpiry,
        });
      }
    }

    // ADDED: if there is already a pending payment with a checkout URL, reuse it
    if (
      existingPayment &&
      existingPayment.status === "pending" &&
      existingPayment.paymongoCheckoutUrl
    ) {
      return res.status(200).json({
        success: true,
        message: "Existing payment link retrieved",
        payment: existingPayment,
        checkoutUrl: existingPayment.paymongoCheckoutUrl,
      });
    }

    // ADDED: create a local pending payment record first if none exists yet
    let payment = existingPayment;

    if (!payment) {
      payment = await Payment.create({
        user: userId,
        resident: resident._id,
        amount,
        billingMonth,
        status: "pending",
        paymentMethod: "paymongo",
      });
    }

    // ADDED: ensure PayMongo secret key is configured
    if (!process.env.PAYMONGO_SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: "PAYMONGO_SECRET_KEY is not configured",
      });
    }

    // ADDED: prepare PayMongo Basic Auth header
    const authKey = Buffer.from(
      `${process.env.PAYMONGO_SECRET_KEY}:`
    ).toString("base64");

    // ADDED: create PayMongo payment link
    const response = await fetch("https://api.paymongo.com/v1/links", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: {
          attributes: {
            amount: amount * 100, // PayMongo uses centavos: ₱100 = 10000
            description: `Garbage Collection Fee - ${billingMonth}`,
            remarks: `Monthly garbage fee for ${billingMonth}`,
          },
        },
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("PayMongo create link error:", result);

      return res.status(500).json({
        success: false,
        message:
          result?.errors?.[0]?.detail || "Failed to create payment link",
      });
    }

    // ADDED: save PayMongo details into the existing local payment record
    payment.paymongoLinkId = result?.data?.id || null;
    payment.paymongoCheckoutUrl =
      result?.data?.attributes?.checkout_url || null;

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Payment link created successfully",
      payment,
      checkoutUrl: payment.paymongoCheckoutUrl,
    });
  } catch (error) {
    console.error("createPaymentLink error:", error);

    // ADDED: safe handling in case unique index prevents duplicate monthly record
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Payment record for this billing month already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating payment link",
    });
  }
};

// ADDED: webhook handler for PayMongo payment updates
export const paymongoWebhook = async (req, res) => {
  try {
    // ADDED: webhook route uses express.raw(), so req.body is a Buffer
    const event = JSON.parse(req.body.toString("utf8"));

    // ADDED: get PayMongo event type
    const eventType = event?.data?.attributes?.type;

    // ADDED: only handle successful payment for payment links
    if (eventType !== "link.payment.paid") {
      return res.sendStatus(200);
    }

    // ADDED: get PayMongo link ID from webhook payload
    const linkId = event?.data?.attributes?.data?.attributes?.link_id;

    if (!linkId) {
      console.error("Webhook error: missing link_id");
      return res.sendStatus(400);
    }

    // ADDED: find local payment record using saved PayMongo link ID
    const payment = await Payment.findOne({
      paymongoLinkId: linkId,
    });

    if (!payment) {
      console.error("Webhook error: payment not found for linkId:", linkId);
      return res.sendStatus(404);
    }

    // ADDED: update payment only if not yet marked as paid
    if (payment.status !== "paid") {
      payment.status = "paid";
      payment.paidAt = new Date();

      // ADDED: set expiry 30 days after payment date
      const expiresAt = getExpiryDate(payment.paidAt);
      payment.expiresAt = expiresAt;

      await payment.save();
      await Resident.findByIdAndUpdate(payment.resident, { $inc: { points: 5 } });
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error("paymongoWebhook error:", error);
    return res.sendStatus(500);
  }
};

// ADDED: get current resident payment status for dashboard
export const getMyCurrentPaymentStatus = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const resident = await Resident.findOne({ user: userId });

    if (!resident) {
      return res.status(404).json({
        success: false,
        message: "Resident profile not found",
      });
    }

    // ADDED: current billing month is still returned for UI/reference
    const billingMonth = getBillingMonth();

    // ADDED: get latest successful payment for this resident
    // IMPORTANT: do not rely only on billingMonth because payment should stay valid for 30 days
    const latestPaidPayment = await Payment.findOne({
      resident: resident._id,
      status: "paid",
    }).sort({ paidAt: -1, createdAt: -1 });

    // ADDED: compute effective expiry safely
    const now = new Date();
    const expiryDate = getEffectiveExpiryDate(latestPaidPayment);
    const isActive = expiryDate && expiryDate > now;

    // ADDED: optional current month record for reference/debugging
    const currentMonthPayment = await Payment.findOne({
      resident: resident._id,
      billingMonth,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      billingMonth,
      payment: isActive ? latestPaidPayment : currentMonthPayment || null,
      status: isActive ? "paid" : "unpaid",
      amount:
        (isActive ? latestPaidPayment?.amount : currentMonthPayment?.amount) ||
        100,
      paidAt: isActive ? latestPaidPayment?.paidAt || null : null,
      expiresAt: isActive ? expiryDate : null,
    });
  } catch (error) {
    console.error("getMyCurrentPaymentStatus error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching payment status",
    });
  }
};

// ADDED: demo-only payment success simulator
export const simulatePaymentSuccess = async (req, res) => {
  try {
    // ADDED: allow only in development for safety
    if (process.env.DEMO_MODE !== "true") {
      return res.status(403).json({
        success: false,
        message: "This endpoint is only available in development",
      });
    }

    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const resident = await Resident.findOne({ user: userId });

    if (!resident) {
      return res.status(404).json({
        success: false,
        message: "Resident profile not found",
      });
    }

    const billingMonth = getBillingMonth();

    const payment = await Payment.findOne({
      resident: resident._id,
      billingMonth,
    }).sort({ createdAt: -1 });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "No payment record found for the current billing month",
      });
    }

    payment.status = "paid";
    payment.paidAt = new Date();

    // ADDED: set expiry 30 days after payment date
    const expiresAt = getExpiryDate(payment.paidAt);
    payment.expiresAt = expiresAt;

    await payment.save();
    await Resident.findByIdAndUpdate(resident._id, { $inc: { points: 5 } });

    return res.status(200).json({
      success: true,
      message: "Payment marked as paid for demo/testing",
      payment,
    });
  } catch (error) {
    console.error("simulatePaymentSuccess error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while simulating payment success",
    });
  }
};