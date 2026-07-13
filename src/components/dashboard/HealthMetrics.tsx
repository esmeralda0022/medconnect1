"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useEffect, useState } from "react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import { Activity, Weight, Heart, Thermometer, Loader2 } from "lucide-react";

export default function HealthMetrics() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHealthData = async () => {
      try {
        const res = await fetch("/api/analytics/patient/health");
        const json = await res.json();
        if (res.ok) setData(json.data);
      } catch (err) {
        console.error("Failed to fetch health data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHealthData();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center p-12">
      <Loader2 className="animate-spin text-blue-500" size={32} />
    </div>
  );

  if (data.length === 0) return (
    <div className="bg-slate-900/30 border border-dashed border-white/10 rounded-2xl p-12 text-center">
      <Activity className="mx-auto text-slate-600 mb-4" size={48} />
      <h3 className="text-white font-bold text-lg">No Health Data Yet</h3>
      <p className="text-slate-500 max-w-xs mx-auto mt-2">
        Vitals from your medical records will appear here as charts once your consultations are complete.
      </p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Blood Pressure Chart */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-6 flex items-center gap-2">
            <Activity size={20} className="text-rose-400" /> Blood Pressure (mmHg)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 10', 'dataMax + 10']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #ffffff10", borderRadius: "12px" }}
                />
                <Legend verticalAlign="top" height={36}/>
                <Line name="Systolic" type="monotone" dataKey="systolic" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: "#f43f5e" }} activeDot={{ r: 6 }} />
                <Line name="Diastolic" type="monotone" dataKey="diastolic" stroke="#fb7185" strokeWidth={2} dot={{ r: 4, fill: "#fb7185" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pulse Rate Chart */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-6 flex items-center gap-2">
            <Heart size={20} className="text-emerald-400" /> Pulse Rate (bpm)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorPulse" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #ffffff10", borderRadius: "12px" }}
                />
                <Area type="monotone" dataKey="pulse" stroke="#10b981" fillOpacity={1} fill="url(#colorPulse)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weight Trend */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-6 flex items-center gap-2">
            <Weight size={20} className="text-blue-400" /> Weight Trend (kg)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 5', 'dataMax + 5']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #ffffff10", borderRadius: "12px" }}
                />
                <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: "#3b82f6" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Body Temperature */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-6 flex items-center gap-2">
            <Thermometer size={20} className="text-orange-400" /> Temperature (°F)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[95, 105]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #ffffff10", borderRadius: "12px" }}
                />
                <Line type="stepAfter" dataKey="temp" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: "#f97316" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
