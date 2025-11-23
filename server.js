import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { Paynow } from "paynow";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow frontend to communicate with this server
app.use(express.json());

// --- CONFIGURATION ---
// Helper to remove accidental whitespace from .env values
const sanitize = (val) => (val ? val.toString().trim() : "");

const PAYNOW_ID = sanitize(process.env.PAYNOW_INTEGRATION_ID);
const PAYNOW_KEY = sanitize(process.env.PAYNOW_INTEGRATION_KEY);

// Check credentials on startup
console.log("\n--- Server Startup Checks ---");
if (!PAYNOW_ID || !PAYNOW_KEY) {
  console.warn(
    "\x1b[33m%s\x1b[0m",
    "⚠️  WARNING: Paynow credentials are missing in .env file."
  );
  console.warn(
    "   Please create a .env file with PAYNOW_INTEGRATION_ID and PAYNOW_INTEGRATION_KEY."
  );
} else {
  console.log("✅ Paynow Credentials found.");
  console.log(`   Integration ID: '${PAYNOW_ID}'`);
  console.log(
    `   Integration Key: '${PAYNOW_KEY.substring(0, 5)}...${PAYNOW_KEY.slice(
      -4
    )}' (masked)`
  );
}

// Email Transporter Configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// --- ROUTES ---

// 1. Health Check
app.get("/", (req, res) => {
  res.send("ZimStore Payment Server is Running");
});

// 2. Initiate Payment
app.post("/api/paynow/initiate", async (req, res) => {
  try {
    const { items, total, email, reference } = req.body;

    // Validate Input
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, error: "Cart is empty" });
    }

    console.log(`\n--- New Transaction Request: ${reference} ---`);
    console.log(`Customer: ${email}, Total: $${total}`);

    // Check if credentials exist before attempting
    if (!PAYNOW_ID || !PAYNOW_KEY) {
      console.error("❌ Error: Missing Paynow credentials.");
      return res.status(500).json({
        success: false,
        error:
          "Server Configuration Error: Paynow Credentials missing in .env file.",
      });
    }

    const paynow = new Paynow(PAYNOW_ID, PAYNOW_KEY);

    paynow.resultUrl = "http://localhost:5000/api/paynow/update";
    paynow.returnUrl = "http://localhost:5173/"; // Returning to home for this demo

    // 2. Create Payment
    const payment = paynow.createPayment(reference, email);

    // 3. Add Items - IMPORTANT: Handle floating point math
    items.forEach((item) => {
      // Fix: Ensure we don't send 19.9999999 to Paynow.
      const price = Number((item.price * item.quantity).toFixed(2));
      payment.add(item.name, price);
    });

    // 4. Send to Paynow
    console.log("Sending request to Paynow...");
    const response = await paynow.send(payment);

    if (response.success) {
      console.log(
        "✅ Paynow Initialization Success. URL:",
        response.redirectUrl
      );

      // 5. Send Confirmation Email
      if (process.env.EMAIL_USER) {
        const mailOptions = {
          from: `"ZimStore" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: `Order Pending: ${reference}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
              <h2 style="color: #059669;">Order Initiated</h2>
              <p>Hello,</p>
              <p>We have received your order request.</p>
              <p><strong>Order Ref:</strong> ${reference}</p>
              <p><strong>Total:</strong> $${Number(total).toFixed(2)}</p>
              <p>Please complete your payment securely via Paynow using the link below:</p>
              <a href="${
                response.redirectUrl
              }" style="background-color: #059669; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display:inline-block; margin-top:10px;">Complete Payment</a>
              <br/><br/>
              <p>Thank you,<br/>The ZimStore Team</p>
            </div>
          `,
        };

        transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            console.error("Error sending email:", error);
          } else {
            console.log("Email sent: " + info.response);
          }
        });
      }

      res.json({
        success: true,
        redirectUrl: response.redirectUrl,
        pollUrl: response.pollUrl,
      });
    } else {
      // CRITICAL LOGGING FOR "Invalid Id"
      console.error("❌ Paynow API Refused Transaction:", response.error);

      if (
        response.error &&
        response.error.toLowerCase().includes("invalid id")
      ) {
        console.error("\n*** DEBUGGING HELP ***");
        console.error("1. You are likely using the Wrong ID.");
        console.error(
          "   - Ensure you are using the 'Integration ID' (usually 4-5 digits)."
        );
        console.error("   - DO NOT use the 'Company ID' or 'Account ID'.");
        console.error(
          "   - Check your Paynow Dashboard > Integrations > [Your Integration] > General Settings."
        );
        console.error("2. Check for whitespace in your .env file.");
        console.error(`   - Current ID being sent: '${PAYNOW_ID}'`);
      }

      // Send the specific error back to frontend so user knows WHY it failed
      res.status(400).json({
        success: false,
        error: `Paynow Error: ${response.error}`,
      });
    }
  } catch (error) {
    console.error("❌ Server Internal Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Paynow Webhook
app.post("/api/paynow/update", (req, res) => {
  console.log("Received Paynow Update:", req.body);
  res.status(200).send("OK");
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
});
