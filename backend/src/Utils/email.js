// backend/src/Utils/email.js
const nodemailer = require("nodemailer");

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const ALERT_EMAIL = process.env.ALERT_EMAIL || "admin@example.com";

let transporter;

// ===============================
// 📧 Initialize Transporter
// ===============================
if (EMAIL_USER && EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });

  console.log(`✅ Email transporter ready: ${EMAIL_USER}`);
} else {
  console.warn("⚠️ Missing EMAIL_USER or EMAIL_PASS in .env — email alerts disabled.");
}

// ======================================================
// 🚨 Low Stock Alert Email
// ======================================================
const sendLowStockAlert = async (item) => {
  if (!transporter) {
    console.warn("⚠️ No transporter — skipping email send (low stock)");
    return;
  }

  const subject = `🚨 Low Stock Alert: ${item.itemName}`;
  const text = `
A product has reached its low stock threshold.

📦 Item Details:
- Item: ${item.itemName}
- Type: ${item.itemType}
- Quantity Left: ${item.quantity}
- Low Stock Limit: ${item.lowStockThreshold}
- Warehouse ID: ${item.warehouseId}

Please restock this item as soon as possible.
`;

  const mailOptions = {
    from: EMAIL_USER,
    to: ALERT_EMAIL,
    subject,
    text,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Low stock email sent → ${ALERT_EMAIL} for item: ${item.itemName}`);
  } catch (error) {
    console.error("❌ Failed to send low stock email:", error.message);
  }
};

// ======================================================
// 🎫 Support Ticket Alert Email
// ======================================================
const sendSupportTicketAlert = async (ticket) => {
  if (!transporter) {
    console.warn("⚠️ No transporter — skipping email send (support ticket)");
    return;
  }

  const subject = `🎫 New Support Ticket Received — ${ticket.subject}`;
  const text = `
A new support ticket has been created.

🧾 Ticket Details:
- Subject: ${ticket.subject}
- Category: ${ticket.category}
- Description: ${ticket.description}
- Status: ${ticket.status || "open"}
- Priority: ${ticket.priority || "medium"}
- User ID: ${ticket.userId}
- Order ID: ${ticket.orderId || "N/A"}
- Warehouse ID: ${ticket.warehouseId || "N/A"}
- Created At: ${new Date(ticket.createdAt).toLocaleString()}

Please review this ticket in your admin dashboard.
`;

  const mailOptions = {
    from: EMAIL_USER,
    to: ALERT_EMAIL,
    subject,
    text,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Support ticket email sent → ${ALERT_EMAIL} for ticket: ${ticket.subject}`);
  } catch (error) {
    console.error("❌ Failed to send support ticket email:", error.message);
  }
};

// ======================================================
// 📨 Exports
// ======================================================
module.exports = {
  sendLowStockAlert,
  sendSupportTicketAlert,
};
