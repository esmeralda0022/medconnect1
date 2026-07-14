import { Client, LocalAuth } from "whatsapp-web.js";
import qrcode from "qrcode-terminal";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3005;

// WhatsApp Client with LocalAuth so session is saved
const client = new Client({
  authStrategy: new LocalAuth({ clientId: "medconnect-bot" }),
  puppeteer: {
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

let isReady = false;

client.on("qr", (qr) => {
  console.log("\n=========================================");
  console.log("📱 SCAN THIS QR CODE WITH WHATSAPP 📱");
  console.log("=========================================\n");
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("✅ WhatsApp Client is ready!");
  isReady = true;
});

client.on("auth_failure", (msg) => {
  console.error("❌ WhatsApp Authentication failure:", msg);
});

client.on("disconnected", (reason) => {
  console.log("⚠️ WhatsApp Client was disconnected", reason);
  isReady = false;
});

client.initialize();

// -- Anti-Ban Message Queue System --
interface MessageTask {
  phone: string;
  message: string;
}

const messageQueue: MessageTask[] = [];
let isProcessingQueue = false;

// Helper: wait for X ms
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Process queue sequentially
async function processQueue() {
  if (isProcessingQueue) return;
  isProcessingQueue = true;

  while (messageQueue.length > 0) {
    const task = messageQueue.shift();
    if (!task) continue;

    try {
      const { phone, message } = task;

      // Format number (India +91 assumed if 10 digits, add @c.us)
      let formattedNumber = phone.replace(/\D/g, "");
      if (formattedNumber.length === 10) formattedNumber = "91" + formattedNumber;
      const chatId = `${formattedNumber}@c.us`;

      // 1. Check if number is registered on WhatsApp
      const isRegistered = await client.isRegisteredUser(chatId);
      if (!isRegistered) {
        console.warn(`[WA] Number ${phone} is not on WhatsApp. Skipping.`);
        continue;
      }

      // 2. Typing Emulation (Anti-ban)
      const typingDuration = Math.floor(Math.random() * 3000) + 2000; // 2 to 5 seconds
      console.log(`[WA] Emulating typing to ${phone} for ${typingDuration}ms...`);
      const chat = await client.getChatById(chatId);
      await chat.sendStateTyping();
      await sleep(typingDuration);
      await chat.clearState();

      // 3. Message Variation (Anti-ban: add timestamp so hashes aren't identical)
      const timestamp = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "numeric", hour12: true });
      const finalMessage = `${message}\n\n🕒 *[Sent at ${timestamp}]*`;

      // 4. Send Message
      await client.sendMessage(chatId, finalMessage);
      console.log(`[WA] Successfully sent message to ${phone}`);

      // 5. Delay before next message (Jitter: 5 to 10 seconds)
      if (messageQueue.length > 0) {
        const jitter = Math.floor(Math.random() * 5000) + 5000;
        console.log(`[WA] Waiting ${jitter}ms before processing next message...`);
        await sleep(jitter);
      }
    } catch (error) {
      console.error("[WA] Error processing message task:", error);
    }
  }

  isProcessingQueue = false;
}

// API Endpoint for Next.js to trigger WhatsApp messages
app.post("/send", (req, res) => {
  const { phone, message } = req.body;

  if (!isReady) {
    return res.status(503).json({ success: false, error: "WhatsApp client is not ready. Please scan QR." });
  }

  if (!phone || !message) {
    return res.status(400).json({ success: false, error: "Phone and message are required." });
  }

  // Add to queue
  messageQueue.push({ phone, message });
  console.log(`[WA] Added message for ${phone} to queue. Queue length: ${messageQueue.length}`);
  
  // Trigger processing
  processQueue();

  return res.json({ success: true, message: "Message added to queue" });
});

app.listen(PORT, () => {
  console.log(`🚀 WhatsApp Microservice running on http://localhost:${PORT}`);
});
