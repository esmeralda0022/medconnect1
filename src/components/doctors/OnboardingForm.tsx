"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, ArrowRight, ArrowLeft, CheckCircle2, Stethoscope, Award, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const OnboardingSchema = z.object({
  registrationNumber: z.string().min(4, "Registration number is required"),
  specializations: z.array(z.string()).min(1, "Choose at least one specialization"),
  qualifications: z.array(z.string()).min(1, "Choose at least one qualification"),
  experience: z.coerce.number().min(0),
  about: z.string().min(50, "At least 50 characters requested for AI matching"),
  consultationFee: z.coerce.number().min(0),
  city: z.string().min(2),
  languages: z.array(z.string()).min(1),
});

type OnboardingData = z.infer<typeof OnboardingSchema>;

const COMMON_SPECIALIZATIONS = [
  "Cardiology", "Dermatology", "Endocrinology", "Gastroenterology", 
  "General Medicine", "Neurology", "Obstetrics & Gynecology", 
  "Oncology", "Ophthalmology", "Orthopedics", "Pediatrics", "Psychiatry"
];

const COMMON_LANGUAGES = ["English", "Hindi", "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Kannada"];

export default function OnboardingForm({ onSuccess }: { onSuccess: () => void }) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, trigger, formState: { errors } } = useForm<OnboardingData>({
    resolver: zodResolver(OnboardingSchema),
    defaultValues: {
      specializations: [],
      qualifications: [],
      languages: ["English"],
    }
  });

  const selectedSpecs = watch("specializations");
  const selectedLangs = watch("languages");

  const onSubmit = async (data: OnboardingData) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const response = await fetch("/api/doctors/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Failed to save profile");
      onSuccess();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep1 = async () => {
    const valid = await trigger(["registrationNumber", "experience"]);
    if (valid) setStep(2);
  };

  const nextStep2 = async () => {
    const valid = await trigger(["specializations", "qualifications", "about"]);
    if (valid) setStep(3);
  };

  const prevStep = () => setStep((s: number) => s - 1);

  return (
    <div style={{ width: "100%", maxWidth: "600px", margin: "0 auto" }}>
      {/* Progress */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2.5rem", position: "relative" }}>
        <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "2px", background: "rgba(255,255,255,0.06)", zIndex: 0 }} />
        {[1, 2, 3].map(s => (
          <div
            key={s}
            style={{
              width: "40px", height: "40px", borderRadius: "50%",
              background: step >= s ? "var(--color-brand-500)" : "var(--color-surface-raised)",
              color: "white", display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, zIndex: 1, border: step >= s ? "none" : "2px solid rgba(255,255,255,0.1)",
              transition: "all 0.3s ease"
            }}
          >
            {step > s ? <CheckCircle2 size={20} /> : s}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step-1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}><Stethoscope style={{ color: "#29a3f5" }} /> Professional Basics</h2>
              <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "2rem" }}>Help us verify your medical credentials.</p>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Medical Registration Number</label>
                  <input {...register("registrationNumber")} placeholder="e.g. MCI-12345" className="form-input" />
                  {errors.registrationNumber && <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{errors.registrationNumber.message}</span>}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Years of Experience</label>
                  <input type="number" {...register("experience")} placeholder="e.g. 10" className="form-input" />
                  {errors.experience && <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{errors.experience.message}</span>}
                </div>

                <button type="button" onClick={nextStep1} className="btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: "1rem" }}>
                  Continue <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}><Award style={{ color: "#a78bfa" }} /> Expertise & Profile</h2>
              <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "2rem" }}>Detailed info helps our AI match the right patients to you.</p>

              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Specializations</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {COMMON_SPECIALIZATIONS.map(spec => (
                      <button
                        key={spec} type="button"
                        onClick={() => {
                          const current = selectedSpecs;
                          const next = current.includes(spec) ? current.filter(s => s !== spec) : [...current, spec];
                          setValue("specializations", next);
                        }}
                        style={{
                          padding: "0.4rem 0.8rem", borderRadius: "999px", fontSize: "0.8rem", fontWeight: 500,
                          cursor: "pointer", border: selectedSpecs.includes(spec) ? "1px solid #a78bfa" : "1px solid rgba(255,255,255,0.1)",
                          background: selectedSpecs.includes(spec) ? "rgba(167,139,250,0.15)" : "transparent",
                          color: selectedSpecs.includes(spec) ? "white" : "#94a3b8", transition: "all 0.2s"
                        }}
                      >
                        {spec}
                      </button>
                    ))}
                  </div>
                  {errors.specializations && <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{errors.specializations.message}</span>}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Qualifications (Comma separated)</label>
                  <input 
                    placeholder="e.g. MBBS, MD, DNB" 
                    onChange={(e) => setValue("qualifications", e.target.value.split(",").map(q => q.trim()))} 
                    className="form-input" 
                  />
                  {errors.qualifications && <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{errors.qualifications.message}</span>}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Professional Bio (For AI Matching)</label>
                  <textarea {...register("about")} rows={4} placeholder="Describe your expertise, focus areas, and patient philosophy…" className="form-input" style={{ borderRadius: "0.75rem", resize: "none" }} />
                  {errors.about && <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{errors.about.message}</span>}
                </div>

                <div style={{ display: "flex", gap: "1rem" }}>
                  <button type="button" onClick={prevStep} className="btn-ghost" style={{ flex: 1, justifyContent: "center" }}><ArrowLeft size={18} /> Back</button>
                  <button type="button" onClick={nextStep2} className="btn-primary" style={{ flex: 2, justifyContent: "center" }}>Continue <ArrowRight size={18} /></button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}><MapPin style={{ color: "#34d399" }} /> Practice Details</h2>
              <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "2rem" }}>Final details about where and how you practice.</p>

              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Practice City</label>
                  <input {...register("city")} placeholder="e.g. Mumbai" className="form-input" />
                  {errors.city && <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{errors.city.message}</span>}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Consultation Fee (₹)</label>
                  <input type="number" {...register("consultationFee")} placeholder="e.g. 500" className="form-input" />
                  {errors.consultationFee && <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{errors.consultationFee.message}</span>}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#cbd5e1" }}>Languages Spoken</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {COMMON_LANGUAGES.map(lang => (
                      <button
                        key={lang} type="button"
                        onClick={() => {
                          const current = selectedLangs;
                          const next = current.includes(lang) ? current.filter((l: string) => l !== lang) : [...current, lang];
                          setValue("languages", next);
                        }}
                        style={{
                          padding: "0.4rem 0.8rem", borderRadius: "999px", fontSize: "0.8rem", fontWeight: 500,
                          cursor: "pointer", border: selectedLangs.includes(lang) ? "1px solid #34d399" : "1px solid rgba(255,255,255,0.1)",
                          background: selectedLangs.includes(lang) ? "rgba(52,211,153,0.15)" : "transparent",
                          color: selectedLangs.includes(lang) ? "white" : "#94a3b8", transition: "all 0.2s"
                        }}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "1rem" }}>
                  <button type="button" onClick={prevStep} className="btn-ghost" style={{ flex: 1, justifyContent: "center" }}><ArrowLeft size={18} /> Back</button>
                  <button type="submit" disabled={isLoading} className="btn-primary" style={{ flex: 2, justifyContent: "center", background: "linear-gradient(135deg, #34d399, #10b981)" }}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "Complete Onboarding"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {apiError && <p style={{ color: "#ef4444", textAlign: "center", marginTop: "1rem", fontSize: "0.85rem" }}>{apiError}</p>}
      
      <style jsx>{`
        .form-input {
          width: 100%;
          padding: 0.75rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.5rem;
          color: white;
          outline: none;
          transition: all 0.2s;
        }
        .form-input:focus {
          border-color: #29a3f5;
          background: rgba(255,255,255,0.06);
        }
      `}</style>
    </div>
  );
}
