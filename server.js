require("dotenv").config();
const crypto = require("crypto");
const express = require("express");
const path = require("path");

const app = express();
const port = Number(process.env.PORT || 3000);

const products = {
  "service-bootcamp": {
    id: "service-bootcamp",
    title: "AI Image Mastery Bootcamp",
    amount: 249000
  },
  "service-mentor": {
    id: "service-mentor",
    title: "1-on-1 Prompt Fight Mentoring",
    amount: 399000
  },
  "tool-bundle": {
    id: "tool-bundle",
    title: "Suhu Toolstack: ChatGPT + Gemini + Grok + CapCut",
    amount: 179000
  }
};

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/duitku/checkout", async (req, res) => {
  try {
    const { productId, name, email, phone } = req.body || {};
    const product = products[productId];

    if (!product) {
      return res.status(400).json({ error: "Invalid product." });
    }

    const merchantCode = process.env.DUITKU_MERCHANT_CODE;
    const apiKey = process.env.DUITKU_API_KEY;
    const callbackUrl = process.env.DUITKU_CALLBACK_URL;
    const returnUrl = process.env.DUITKU_RETURN_URL;

    if (!merchantCode || !apiKey || !callbackUrl || !returnUrl) {
      return res.status(500).json({
        error:
          "Duitku is not configured. Set DUITKU_MERCHANT_CODE, DUITKU_API_KEY, DUITKU_CALLBACK_URL, and DUITKU_RETURN_URL."
      });
    }

    const merchantOrderId = `AICENG-${Date.now()}`;
    const paymentAmount = product.amount;
    const signature = crypto
      .createHash("md5")
      .update(`${merchantCode}${merchantOrderId}${paymentAmount}${apiKey}`)
      .digest("hex");

    const duitkuUrl =
      String(process.env.DUITKU_IS_PRODUCTION).toLowerCase() === "true"
        ? "https://passport.duitku.com/webapi/api/merchant/v2/inquiry"
        : "https://sandbox.duitku.com/webapi/api/merchant/v2/inquiry";

    const payload = {
      merchantCode,
      paymentAmount,
      merchantOrderId,
      productDetails: product.title,
      customerVaName: name || "Suhu Aiceng Student",
      email: email || "student@example.com",
      phoneNumber: phone || "081234567890",
      callbackUrl,
      returnUrl,
      signature,
      expiryPeriod: 60
    };

    const duitkuResponse = await fetch(duitkuUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const bodyText = await duitkuResponse.text();
    let duitkuData = {};
    try {
      duitkuData = JSON.parse(bodyText);
    } catch (_error) {
      duitkuData = { raw: bodyText };
    }

    if (!duitkuResponse.ok || !duitkuData.paymentUrl) {
      return res.status(502).json({
        error: "Failed to create Duitku transaction.",
        duitku: duitkuData
      });
    }

    return res.json({
      paymentUrl: duitkuData.paymentUrl,
      merchantOrderId,
      product
    });
  } catch (error) {
    return res.status(500).json({
      error: "Unexpected server error.",
      details: error.message
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`Landing page ready on http://localhost:${port}`);
});
