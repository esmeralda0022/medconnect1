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
  doctorEmail?: string;
  doctorPhone?: string;
  date: string;
  time: string;
  type: string;
  meetingLink?: string;
  symptoms?: string;
}

function generateIcsEvent(details: AppointmentDetails): string {
  // Very basic ICS generation
  const [startHour, startMin] = details.time.split(" - ")[0].split(":").map(Number);
  const [endHour, endMin] = details.time.split(" - ")[1].split(":").map(Number);
  
  const startDate = new Date(`${details.date}T${String(startHour).padStart(2, "0")}:${String(startMin).padStart(2, "0")}:00`);
  const endDate = new Date(`${details.date}T${String(endHour).padStart(2, "0")}:${String(endMin).padStart(2, "0")}:00`);
  
  const formatDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  };

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MedConnect//EN",
    "BEGIN:VEVENT",
    `UID:${details.id}@medconnect.com`,
    `DTSTAMP:${formatDate(new Date())}`,
    `DTSTART:${formatDate(startDate)}`,
    `DTEND:${formatDate(endDate)}`,
    `SUMMARY:Appointment with ${details.doctorName}`,
    `DESCRIPTION:Appointment Type: ${details.type}\\nMeeting Link: ${details.meetingLink || "N/A"}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\\r\\n");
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
      attachments: [
        {
          filename: 'appointment.ics',
          content: generateIcsEvent(details),
          contentType: 'text/calendar'
        }
      ]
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

export async function sendDoctorBookingNotification(details: AppointmentDetails) {
  if (details.doctorPhone) {
    const waMessage = `Hello Dr. *${details.doctorName}*,\n\nA new appointment has been booked!\n\nPatient: *${details.patientName}*\nDate: *${details.date}* at *${details.time}*\nType: ${details.type}${details.symptoms ? `\nSymptoms: ${details.symptoms}` : ""}\n\nPlease check your dashboard.`;
    await sendWhatsAppMessage(details.doctorPhone, waMessage);
  }

  if (!details.doctorEmail) {
    return;
  }

  const subject = `New Appointment Booked: ${details.patientName}`;
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #a78bfa;">New Appointment</h2>
      <p>Hello <strong>Dr. ${details.doctorName}</strong>,</p>
      <p>A new appointment has been booked by <strong>${details.patientName}</strong>.</p>
      
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Date:</strong> ${details.date}</p>
        <p style="margin: 5px 0;"><strong>Time:</strong> ${details.time}</p>
        <p style="margin: 5px 0;"><strong>Type:</strong> ${details.type}</p>
        ${details.symptoms ? `<p style="margin: 5px 0;"><strong>Symptoms:</strong> ${details.symptoms}</p>` : ""}
      </div>

      <p>You can view full details in your MedConnect Dashboard.</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: '"MedConnect" <noreply@medconnect.example.com>',
      to: details.doctorEmail,
      subject,
      html,
      attachments: [
        {
          filename: 'appointment.ics',
          content: generateIcsEvent(details),
          contentType: 'text/calendar'
        }
      ]
    });

    if (useMock) {
      console.log(`[EMAIL SENT] To Doctor: ${details.doctorEmail}`);
    } else {
      console.log(`[Notifications] Doctor email sent to ${details.doctorEmail}.`);
    }
  } catch (error) {
    console.error("[Notifications] Failed to send doctor email:", error);
  }
}
