/**
 * MedConnect — Database Seed (Neon PostgreSQL)
 * Uses standard PrismaClient with DIRECT_URL for seeding
 */
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(process.cwd(), ".env") });

// Use DIRECT_URL for seeding (bypasses PgBouncer which doesn't support transactions)
const db = new PrismaClient({
  datasources: { db: { url: process.env.DIRECT_URL || process.env.DATABASE_URL } },
  log: ["error"],
});

function randomId() {
  return `seed-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function generateSlots(doctorId: string) {
  const times = [
    ["09:00", "09:30"], ["09:30", "10:00"], ["10:00", "10:30"],
    ["11:00", "11:30"], ["11:30", "12:00"], ["14:00", "14:30"],
    ["14:30", "15:00"], ["15:00", "15:30"], ["16:00", "16:30"],
    ["17:00", "17:30"],
  ];
  const result = [];
  for (let day = 1; day <= 7; day++) {
    for (const [start, end] of times) {
      result.push({
        doctorId,
        date: daysFromNow(day),
        startTime: start,
        endTime: end,
        duration: 30,
        isAvailable: true,
      });
    }
  }
  return result;
}

const HOSPITALS = [
  { name: "Apollo Hospitals", city: "Mumbai", state: "Maharashtra", registrationNo: "MH-HOSP-2001-0042", phone: "+91-22-6789-0000", website: "https://apollohospitals.com", address: "Sahar Road, Andheri East, Mumbai" },
  { name: "Fortis Healthcare", city: "Delhi", state: "Delhi", registrationNo: "DL-HOSP-2003-0117", phone: "+91-11-4411-4411", website: "https://fortishealthcare.com", address: "Sector 62, Noida, Delhi NCR" },
  { name: "AIIMS Delhi", city: "Delhi", state: "Delhi", registrationNo: "DL-HOSP-1956-0001", phone: "+91-11-2658-8500", website: "https://aiims.edu", address: "Ansari Nagar East, New Delhi" },
];

const DOCTORS = [
  { name: "Dr. Priya Sharma", email: "priya.sharma@medconnect.dev", specializations: ["Cardiologist", "Internal Medicine"], qualifications: ["MBBS", "MD Cardiology", "DM Cardiology"], experience: 14, about: "Specialist in interventional cardiology with 14 years of experience at top cardiac centers.", languages: ["English", "Hindi"], consultationFee: 1200, videoConsultFee: 900, city: "Mumbai", state: "Maharashtra", rating: 4.8, totalReviews: 312, hospitalIndex: 0 },
  { name: "Dr. Arjun Mehta", email: "arjun.mehta@medconnect.dev", specializations: ["Neurologist", "Headache Specialist"], qualifications: ["MBBS", "MD Neurology", "DM Neurology"], experience: 11, about: "Expert neurologist focusing on epilepsy, stroke, and movement disorders.", languages: ["English", "Hindi", "Gujarati"], consultationFee: 1500, videoConsultFee: 1100, city: "Delhi", state: "Delhi", rating: 4.7, totalReviews: 198, hospitalIndex: 1 },
  { name: "Dr. Kavitha Reddy", email: "kavitha.reddy@medconnect.dev", specializations: ["Gynecologist", "Obstetrician"], qualifications: ["MBBS", "MS Obstetrics & Gynecology"], experience: 9, about: "Compassionate women's health specialist with expertise in high-risk pregnancies.", languages: ["English", "Telugu", "Hindi"], consultationFee: 800, videoConsultFee: 600, city: "Hyderabad", state: "Telangana", rating: 4.9, totalReviews: 445, hospitalIndex: null },
  { name: "Dr. Suresh Iyer", email: "suresh.iyer@medconnect.dev", specializations: ["Orthopedic Surgeon", "Sports Medicine"], qualifications: ["MBBS", "MS Orthopaedics", "Fellowship in Sports Medicine"], experience: 16, about: "Senior orthopedic surgeon specializing in joint replacement and arthroscopic surgeries.", languages: ["English", "Tamil", "Hindi"], consultationFee: 1800, videoConsultFee: 1200, city: "Chennai", state: "Tamil Nadu", rating: 4.6, totalReviews: 267, hospitalIndex: null },
  { name: "Dr. Nisha Patel", email: "nisha.patel@medconnect.dev", specializations: ["Dermatologist", "Cosmetologist"], qualifications: ["MBBS", "MD Dermatology"], experience: 8, about: "Skin specialist with expertise in medical and cosmetic dermatology.", languages: ["English", "Hindi", "Gujarati"], consultationFee: 700, videoConsultFee: 500, city: "Ahmedabad", state: "Gujarat", rating: 4.7, totalReviews: 389, hospitalIndex: null },
  { name: "Dr. Ramesh Kumar", email: "ramesh.kumar@medconnect.dev", specializations: ["General Physician", "Diabetologist"], qualifications: ["MBBS", "MD Internal Medicine", "Certificate in Diabetes Management"], experience: 20, about: "Experienced general physician and diabetes specialist. Trusted by over 5000 patients.", languages: ["English", "Hindi", "Telugu"], consultationFee: 500, videoConsultFee: 400, city: "Bangalore", state: "Karnataka", rating: 4.5, totalReviews: 621, hospitalIndex: null },
  { name: "Dr. Anjali Singh", email: "anjali.singh@medconnect.dev", specializations: ["Pediatrician", "Neonatologist"], qualifications: ["MBBS", "MD Pediatrics", "Fellowship in Neonatology"], experience: 12, about: "Child health specialist with special focus on newborn care and developmental pediatrics.", languages: ["English", "Hindi"], consultationFee: 900, videoConsultFee: 700, city: "Lucknow", state: "Uttar Pradesh", rating: 4.8, totalReviews: 503, hospitalIndex: 2 },
  { name: "Dr. Vikram Bose", email: "vikram.bose@medconnect.dev", specializations: ["Psychiatrist", "Mental Health Specialist"], qualifications: ["MBBS", "MD Psychiatry"], experience: 10, about: "Compassionate psychiatrist specializing in anxiety, depression, and addiction disorders.", languages: ["English", "Hindi", "Bengali"], consultationFee: 1200, videoConsultFee: 1000, city: "Kolkata", state: "West Bengal", rating: 4.9, totalReviews: 178, hospitalIndex: null },
  { name: "Dr. Meera Joshi", email: "meera.joshi@medconnect.dev", specializations: ["Ophthalmologist", "Retina Specialist"], qualifications: ["MBBS", "MS Ophthalmology", "Fellowship in Vitreoretinal Surgery"], experience: 13, about: "Eye specialist with expertise in cataract, glaucoma, and retinal diseases.", languages: ["English", "Hindi", "Marathi"], consultationFee: 1000, videoConsultFee: 800, city: "Pune", state: "Maharashtra", rating: 4.7, totalReviews: 291, hospitalIndex: 0 },
  { name: "Dr. Anil Kapoor", email: "anil.kapoor@medconnect.dev", specializations: ["Gastroenterologist", "Hepatologist"], qualifications: ["MBBS", "MD Medicine", "DM Gastroenterology"], experience: 15, about: "Specialist in digestive system disorders, liver diseases, and endoscopic procedures.", languages: ["English", "Hindi", "Punjabi"], consultationFee: 1300, videoConsultFee: 1000, city: "Delhi", state: "Delhi", rating: 4.6, totalReviews: 334, hospitalIndex: 1 },
];

const PATIENTS = [
  { name: "Rohan Verma", email: "rohan.verma@patient.dev", phone: "+919876543210", gender: "Male", bloodGroup: "B+", city: "Mumbai", state: "Maharashtra", allergies: ["Penicillin"], medicalHistory: ["Hypertension", "Type 2 Diabetes"], emergencyContact: "+919876543299" },
  { name: "Sneha Gupta", email: "sneha.gupta@patient.dev", phone: "+919876543211", gender: "Female", bloodGroup: "O+", city: "Delhi", state: "Delhi", allergies: [], medicalHistory: ["Asthma"], emergencyContact: "+919876543298" },
  { name: "Amit Shah", email: "amit.shah@patient.dev", phone: "+919876543212", gender: "Male", bloodGroup: "A+", city: "Ahmedabad", state: "Gujarat", allergies: ["Sulfa drugs"], medicalHistory: [], emergencyContact: "+919876543297" },
  { name: "Preethi Nair", email: "preethi.nair@patient.dev", phone: "+919876543213", gender: "Female", bloodGroup: "AB-", city: "Kochi", state: "Kerala", allergies: [], medicalHistory: ["Hypothyroidism"], emergencyContact: "+919876543296" },
  { name: "Karan Malhotra", email: "karan.malhotra@patient.dev", phone: "+919876543214", gender: "Male", bloodGroup: "O-", city: "Chandigarh", state: "Punjab", allergies: ["Aspirin"], medicalHistory: ["Migraine"], emergencyContact: "+919876543295" },
];

async function main() {
  console.log("🌱 Seeding MedConnect → Neon PostgreSQL\n");
  console.log(`📡 Connected to: ${process.env.DIRECT_URL?.split("@")[1]?.split("/")[0] || "neon"}\n`);

  // 1. Hospitals
  console.log("🏥 Creating hospitals...");
  const hospitalRecords: any[] = [];
  for (const h of HOSPITALS) {
    const user = await db.user.create({
      data: {
        supabaseId: randomId(),
        email: `${h.name.toLowerCase().replace(/\s+/g, ".")}@hospital.dev`,
        name: h.name, role: "HOSPITAL", isVerified: true,
        hospitalProfile: {
          create: {
            name: h.name, registrationNo: h.registrationNo,
            city: h.city, state: h.state, phone: h.phone,
            website: h.website, address: h.address, isVerified: true,
            facilities: ["ICU", "Emergency", "OPD", "Pharmacy", "Lab"],
          },
        },
      },
      include: { hospitalProfile: true },
    });
    hospitalRecords.push(user.hospitalProfile);
    console.log(`  ✓ ${h.name} (${h.city})`);
  }

  // 2. Doctors
  console.log("\n👨‍⚕️ Creating doctors...");
  const doctorProfiles: any[] = [];
  for (const d of DOCTORS) {
    const hospitalId = d.hospitalIndex !== null ? hospitalRecords[d.hospitalIndex!]?.id ?? null : null;
    const user = await db.user.create({
      data: {
        supabaseId: randomId(), email: d.email, name: d.name,
        role: "DOCTOR", isVerified: true,
        doctorProfile: {
          create: {
            specializations: d.specializations,
            qualifications: d.qualifications,
            languages: d.languages,
            experience: d.experience, about: d.about,
            consultationFee: d.consultationFee, videoConsultFee: d.videoConsultFee,
            city: d.city, state: d.state,
            rating: d.rating, totalReviews: d.totalReviews,
            isVerified: true, isAvailable: true,
            ...(hospitalId ? { hospitalId } : {}),
          },
        },
      },
      include: { doctorProfile: true },
    });
    doctorProfiles.push(user.doctorProfile);
    console.log(`  ✓ ${d.name} — ${d.specializations[0]} (${d.city})`);
  }

  // 3. Slots
  console.log("\n📅 Creating slots...");
  let totalSlots = 0;
  for (const profile of doctorProfiles) {
    const slotData = generateSlots(profile!.id);
    await db.doctorSlot.createMany({ data: slotData });
    totalSlots += slotData.length;
  }
  console.log(`  ✓ ${totalSlots} slots across ${doctorProfiles.length} doctors`);

  // 4. Patients
  console.log("\n🧑‍⚕️ Creating patients...");
  const patientRecords: any[] = [];
  for (const p of PATIENTS) {
    const user = await db.user.create({
      data: {
        supabaseId: randomId(), email: p.email, phone: p.phone,
        name: p.name, role: "PATIENT", isVerified: true,
        patientProfile: {
          create: {
            gender: p.gender, bloodGroup: p.bloodGroup,
            city: p.city, state: p.state,
            allergies: p.allergies, medicalHistory: p.medicalHistory,
            emergencyContact: p.emergencyContact,
            dateOfBirth: new Date(
              1985 + Math.floor(Math.random() * 20),
              Math.floor(Math.random() * 12),
              Math.floor(Math.random() * 28) + 1
            ),
          },
        },
      },
      include: { patientProfile: true },
    });
    patientRecords.push(user);
    console.log(`  ✓ ${p.name} (${p.city})`);
  }

  // 5. Appointments
  console.log("\n📋 Creating appointments...");
  const apptData = [
    { pIdx: 0, dIdx: 0, status: "COMPLETED", type: "IN_PERSON", symptoms: "Chest pain and shortness of breath", urgency: "HIGH", isPaid: true },
    { pIdx: 1, dIdx: 1, status: "CONFIRMED", type: "VIDEO", symptoms: "Recurring headaches and dizziness", urgency: "MODERATE", isPaid: true },
    { pIdx: 2, dIdx: 4, status: "PENDING", type: "IN_PERSON", symptoms: "Skin rash on arms and neck", urgency: "LOW", isPaid: false },
    { pIdx: 3, dIdx: 2, status: "COMPLETED", type: "IN_PERSON", symptoms: "Routine prenatal checkup", urgency: "LOW", isPaid: true },
    { pIdx: 4, dIdx: 7, status: "CONFIRMED", type: "VIDEO", symptoms: "Anxiety and sleep problems", urgency: "MODERATE", isPaid: true },
    { pIdx: 0, dIdx: 5, status: "COMPLETED", type: "IN_PERSON", symptoms: "Blood sugar management", urgency: "MODERATE", isPaid: true },
    { pIdx: 1, dIdx: 6, status: "PENDING", type: "IN_PERSON", symptoms: "Child fever and cough", urgency: "MODERATE", isPaid: false },
    { pIdx: 2, dIdx: 9, status: "CONFIRMED", type: "VIDEO", symptoms: "Acid reflux and stomach pain", urgency: "LOW", isPaid: true },
  ];
  let apptCount = 0;
  for (const a of apptData) {
    const patient = patientRecords[a.pIdx];
    const doctor = doctorProfiles[a.dIdx];
    if (!patient || !doctor) continue;
    const slot = await db.doctorSlot.findFirst({ where: { doctorId: doctor.id, isAvailable: true } });
    if (!slot) continue;
    await db.appointment.create({
      data: {
        patientId: patient.id, doctorId: doctor.id, slotId: slot.id,
        status: a.status as any, type: a.type as any, urgency: a.urgency as any,
        symptoms: a.symptoms, fee: doctor.consultationFee,
        isPaid: a.isPaid, paymentStatus: a.isPaid ? "PAID" : "PENDING",
      },
    });
    await db.doctorSlot.update({ where: { id: slot.id }, data: { isAvailable: false } });
    apptCount++;
  }
  console.log(`  ✓ ${apptCount} appointments`);

  // 6. Medical Records
  console.log("\n📁 Creating medical records...");
  const completedAppts = await db.appointment.findMany({ where: { status: "COMPLETED" } });
  for (const appt of completedAppts) {
    await db.medicalRecord.create({
      data: {
        appointmentId: appt.id, patientId: appt.patientId, doctorId: appt.doctorId,
        diagnosis: "Patient reviewed and treated. Condition stable.",
        symptoms: appt.symptoms ?? "General consultation",
        vitals: { bp: "120/80", pulse: "72", weight: "68", temp: "98.6", spo2: "98" },
        medications: [
          { name: "Paracetamol 500mg", dosage: "1 tablet", frequency: "Twice daily", duration: "5 days" },
          { name: "Vitamin D3 1000IU", dosage: "1 capsule", frequency: "Once daily", duration: "30 days" },
        ],
        instructions: "Take medicines with food. Rest 2 days. Follow up if symptoms persist.",
        followUpDate: daysFromNow(14), isSigned: true, signedAt: new Date(),
        digitalSignature: `DR-SIG-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      },
    });
  }
  console.log(`  ✓ ${completedAppts.length} medical records`);

  // 7. Reviews
  console.log("\n⭐ Creating reviews...");
  const reviewComments = [
    { rating: 5, comment: "Excellent doctor! Very thorough and caring.", sentiment: "positive" },
    { rating: 4, comment: "Good consultation. Clear explanation of my condition.", sentiment: "positive" },
    { rating: 5, comment: "Very professional and knowledgeable.", sentiment: "positive" },
  ];
  let reviewCount = 0;
  for (let i = 0; i < completedAppts.length && i < reviewComments.length; i++) {
    const appt = completedAppts[i];
    await db.review.create({
      data: {
        appointmentId: appt.id, doctorId: appt.doctorId, authorId: appt.patientId,
        ...reviewComments[i], isVisible: true,
      },
    });
    reviewCount++;
  }
  console.log(`  ✓ ${reviewCount} reviews`);

  // 8. Audit Logs
  console.log("\n📝 Creating audit logs...");
  const paidAppts = await db.appointment.findMany({ where: { isPaid: true }, take: 3 });
  for (const appt of paidAppts) {
    await db.auditLog.create({
      data: {
        userId: appt.patientId, appointmentId: appt.id,
        action: "PAYMENT_CONFIRMED",
        payload: { fee: appt.fee, paymentStatus: "PAID", timestamp: new Date().toISOString() },
        ip: "127.0.0.1",
      },
    });
  }
  console.log(`  ✓ ${paidAppts.length} audit logs`);

  console.log("\n✅ Seed complete!");
  console.log(`  🏥 ${HOSPITALS.length} hospitals`);
  console.log(`  👨‍⚕️ ${DOCTORS.length} doctors`);
  console.log(`  📅 ${totalSlots} slots`);
  console.log(`  🧑‍⚕️ ${PATIENTS.length} patients`);
  console.log(`  📋 ${apptCount} appointments`);
  console.log(`  📁 ${completedAppts.length} medical records`);
  console.log(`  ⭐ ${reviewCount} reviews`);
  console.log("\n🚀 http://localhost:3000");
}

main()
  .catch((e) => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(() => db.$disconnect());
