import { getAuthUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, CheckCircle, Ban, LogOut } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const user = await getAuthUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    redirect("/dashboard");
  }

  const [
    totalUsers,
    totalDoctors,
    unverifiedDoctors,
    totalAppointments,
  ] = await Promise.all([
    db.user.count(),
    db.doctorProfile.count(),
    db.doctorProfile.findMany({
      where: { isVerified: false },
      include: { user: true },
    }),
    db.appointment.count(),
  ]);

  return (
    <div className="min-h-screen bg-gray-50/50">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🩺</span>
          <span className="font-extrabold text-lg">MedConnect</span>
          <span className="ml-2 text-[10px] font-bold px-2 py-1 bg-red-100 text-red-600 rounded-full border border-red-200">ADMIN</span>
        </div>
        <div className="flex items-center gap-4">
          <form action="/api/auth/logout" method="POST">
            <button type="submit" className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-200 rounded-lg px-3 py-1.5 text-sm font-semibold hover:bg-red-100">
              <LogOut size={14} /> Logout
            </button>
          </form>
        </div>
      </nav>

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>

      {/* Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctors</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDoctors}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appointments</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAppointments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
            <CheckCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unverifiedDoctors.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Queue */}
      <Card>
        <CardHeader>
          <CardTitle>Doctor Verification Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {unverifiedDoctors.length === 0 ? (
            <p className="text-sm text-muted-foreground">All doctors are verified.</p>
          ) : (
            <div className="divide-y rounded-md border">
              {unverifiedDoctors.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{doc.user.name}</p>
                    <p className="text-sm text-muted-foreground">Reg No: {doc.registrationNumber || "N/A"}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/doctors/${doc.id}`}
                      className="rounded-md bg-secondary px-3 py-1.5 text-sm font-medium hover:bg-secondary/80"
                    >
                      View Profile
                    </Link>
                    {/* In a real app, this would be a server action to verify */}
                    <button className="flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700">
                      <CheckCircle className="h-4 w-4" /> Verify
                    </button>
                    <button className="flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700">
                      <Ban className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
