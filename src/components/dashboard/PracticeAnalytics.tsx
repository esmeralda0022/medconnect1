"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { useEffect, useState } from "react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from "recharts";
import { TrendingUp, Users, CheckCircle, IndianRupee, Loader2 } from "lucide-react";

const COLORS = ["#29a3f5", "#34d399", "#f59e0b", "#ef4444", "#a78bfa"];

export default function PracticeAnalytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch("/api/analytics/doctor");
        const json = await res.json();
        if (res.ok) setData(json.data);
      } catch (err) {
        console.error("Failed to fetch analytics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center p-12">
      <Loader2 className="animate-spin text-blue-500" size={32} />
    </div>
  );

  if (!data) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Total Earnings" 
          value={`₹${data.stats.totalEarnings.toLocaleString()}`} 
          icon={<IndianRupee className="text-green-400" />} 
          trend="+12% from last month"
        />
        <StatCard 
          label="Total Patients" 
          value={data.stats.totalPatients} 
          icon={<Users className="text-blue-400" />} 
          trend="+5 new this week"
        />
        <StatCard 
          label="Completion Rate" 
          value={`${data.stats.completionRate}%`} 
          icon={<CheckCircle className="text-purple-400" />} 
          trend="Strong performance"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Earnings Chart */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-400" /> Revenue Trend (30d)
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #ffffff10", borderRadius: "12px" }}
                  itemStyle={{ color: "#29a3f5" }}
                />
                <Line type="monotone" dataKey="earnings" stroke="#29a3f5" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Appointment Status Pie */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-6">Appointment Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.statusData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #ffffff10", borderRadius: "12px" }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: "20px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend }: { label: string, value: any, icon: any, trend: string }) {
  return (
    <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white/5 rounded-xl">{icon}</div>
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Live</span>
      </div>
      <p className="text-slate-400 text-sm mb-1">{label}</p>
      <h4 className="text-2xl font-black text-white mb-2">{value}</h4>
      <p className="text-xs text-slate-500 font-medium">{trend}</p>
    </div>
  );
}
