"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  Users, 
  Calendar, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  ChevronRight,
  Stethoscope,
  Loader2,
  ArrowRight,
  CheckCircle
} from "lucide-react";
import PracticeAnalytics from "@/components/dashboard/PracticeAnalytics";

export default function DoctorDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const supabase = createClient();
        const { data: { user: supabaseUser } } = await supabase.auth.getUser();
        if (!supabaseUser) return (window.location.href = "/login");

        const res = await fetch(`/api/appointments?doctorId=${supabaseUser.id}`); // This API needs to exist or be handled
        // For now, let's assume we fetch the user profile and appointments in one go or separate
        const userRes = await fetch("/api/user/profile"); // We might need this API
        const userData = await userRes.json();
        setUser(userData.data);
        
        const apptRes = await fetch("/api/appointments/doctor"); // Let's create this
        const apptData = await apptRes.json();
        setAppointments(apptData.data);
      } catch (err) {
        console.error("Dashboard hit a snag", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0f172a]">
        <Loader2 size={40} className="animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-12">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            Welcome back, <span className="gradient-text">Dr. {user.name}</span>
          </h1>
          <p className="text-slate-400 mt-2 text-lg">
            Here is what is happening with your practice today.
          </p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all font-semibold flex items-center gap-2 border border-white/5">
            Export Report
          </button>
          <a href="/dashboard/doctor/appointments" className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all font-semibold flex items-center gap-2 border border-white/5 no-underline" style={{ borderColor: 'rgba(167,139,250,0.3)', color: '#a78bfa' }}>
            <Calendar size={18} /> Appointments
          </a>
          <a href="/dashboard/doctor/slots" className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all font-semibold flex items-center gap-2 no-underline shadow-lg shadow-blue-500/20">
            Manage Slots <ArrowRight size={18} />
          </a>
        </div>
      </div>

      {/* Analytics Section */}
      <PracticeAnalytics />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Appointments */}
        <div className="lg:col-span-2 card p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold text-white">Upcoming Appointments</h3>
            <button className="text-blue-400 font-bold hover:text-blue-300 transition-colors">
              View All
            </button>
          </div>
          
          <div className="space-y-4">
            {appointments.length === 0 ? (
              <div className="text-center py-12 bg-white/2">
                <p className="text-slate-500">No upcoming appointments.</p>
              </div>
            ) : (
              appointments.map((app) => (
                <div key={app.id} className="flex items-center justify-between p-4 bg-white/2 hover:bg-white/5 border border-white/5 rounded-2xl transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      {app.patient.avatar ? <img src={app.patient.avatar} className="w-full h-full rounded-full object-cover" /> : "👤"}
                    </div>
                    <div>
                      <h4 className="text-white font-bold">{app.patient.name}</h4>
                      <p className="text-slate-500 text-sm">{app.type} · {app.slot.startTime} - {app.slot.endTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {app.type === "VIDEO" && app.roomId && (
                      <a 
                        href={`/consultation/meeting/${app.id}`} 
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg no-underline transition-all"
                      >
                        Join Call
                      </a>
                    )}
                    <button className="p-2 text-slate-500 hover:text-white transition-colors">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Practice Overview */}
        <div className="card p-8 h-full">
          <h3 className="text-xl font-bold text-white mb-8">Practice Overview</h3>
          <div className="space-y-6">
             <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500/20 transition-all">
                  <Stethoscope size={24} />
                </div>
                <div>
                  <h4 className="text-white font-bold">Specialties</h4>
                  <p className="text-slate-400 text-sm line-clamp-1">{JSON.parse(user.doctorProfile.specializations).join(", ")}</p>
                </div>
             </div>

             <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400 group-hover:bg-green-500/20 transition-all">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <h4 className="text-white font-bold">Consultation Fee</h4>
                  <p className="text-slate-400 text-sm">₹{user.doctorProfile.consultationFee}</p>
                </div>
             </div>

             <div className="pt-6 border-t border-white/5">
                <p className="text-slate-500 text-xs uppercase font-bold tracking-widest mb-4">Verification Status</p>
                <div className="flex items-center gap-2 text-green-400 bg-green-400/5 px-4 py-2 rounded-xl">
                   <CheckCircle size={16} />
                   <span className="text-sm font-bold">MCI Verified</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

