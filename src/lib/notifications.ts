import nodemailer from "nodemailer";

// In development, we use a mock transporter that logs to the console.
// In production, you would configure SMTP credentials here.
const isDev = process.env.NODE_ENV !== "production";

const useMock = isDev && !process.env.SMTP_HOST;

const transporter = nodemailer.createTransport(
  useMock
    ? ({
        streamTransport: true,
        newline: "unix",
      } as any)
    : {
        host: process.env.SMTP_HOST || "smtp.example.com",
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: parseInt(process.env.SMTP_PORT || "587") === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      } as any
);

export interface AppointmentDetails {
  id: string;
  patientName: string;
  patientEmail?: string;
  patientPhone?: string;
  doctorName: string;
  date: string;
  time: string;
  type: string;
  meetingLink?: string;
}

export async function sendWhatsAppMessage(phone: string, message: string) {
  try {
    const res = await fetch("http://localhost:3005/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, message }),
    });
    if (!res.ok) {
      console.warn("[WhatsApp] Failed to queue message, WA service might be down");
    }
  } catch (error) {
    console.warn("[WhatsApp] Service not reachable");
  }
}

export async function sendAppointmentConfirmation(details: AppointmentDetails) {
  if (details.patientPhone) {
    const waMessage = `Hello *${details.patientName}*, your appointment with *Dr. ${details.doctorName}* is confirmed for *${details.date}* at *${details.time}*.\n\nType: ${details.type}${details.meetingLink ? `\nLink: ${details.meetingLink}` : ""}\n\nPlease arrive/join 5 mins early.`;
    await sendWhatsAppMessage(details.patientPhone, waMessage);
  }

  if (!details.patientEmail) {
    console.warn("[Notifications] No patient email provided for appointment", details.id);
    return;
  }

  const subject = `Appointment Confirmed: Dr. ${details.doctorName}`;
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #2563eb;">Appointment Confirmed</h2>
      <p>Hello <strong>${details.patientName}</strong>,</p>
      <p>Your appointment with <strong>Dr. ${details.doctorName}</strong> has been successfully booked.</p>
      
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Date:</strong> ${details.date}</p>
        <p style="margin: 5px 0;"><strong>Time:</strong> ${details.time}</p>
        <p style="margin: 5px 0;"><strong>Type:</strong> ${details.type}</p>
        ${
          details.meetingLink
            ? `<p style="margin: 5px 0;"><strong>Meeting Link:</strong> <a href="${details.meetingLink}">${details.meetingLink}</a></p>`
            : ""
        }
      </div>

      <p>Please arrive/join 5 minutes before the scheduled time.</p>
      <p>Thank you for choosing MedConnect!</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: '"MedConnect" <noreply@medconnect.example.com>',
      to: details.patientEmail,
      subject,
      html,
    });

    if (useMock) {
      console.log("================ [EMAIL SENT] ================");
      console.log(`To: ${details.patientEmail}`);
      console.log(`Subject: ${subject}`);
      console.log((info as any).message?.toString() || info.messageId);
      console.log("==============================================");
    } else {
      console.log(`[Notifications] Real email sent successfully to ${details.patientEmail}. Message ID: ${info.messageId}`);
    }
  } catch (error) {
    console.error("[Notifications] Failed to send email:", error);
  }
}
