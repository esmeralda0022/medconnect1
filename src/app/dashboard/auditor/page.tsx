import { getAuthUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { ShieldCheck, LogOut } from "lucide-react";

export default async function AuditorDashboardPage() {
  const user = await getAuthUser();
  if (!user || (user.role !== "AUDITOR" && user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    redirect("/dashboard");
  }

  // Fetch recent audit logs
  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: true, appointment: true },
  });

  return (
    <div className="min-h-screen bg-gray-50/50">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🩺</span>
          <span className="font-extrabold text-lg">MedConnect</span>
          <span className="ml-2 text-[10px] font-bold px-2 py-1 bg-purple-100 text-purple-600 rounded-full border border-purple-200">AUDITOR</span>
        </div>
        <div className="flex items-center gap-4">
          <form action="/api/auth/logout" method="POST">
            <button type="submit" className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-200 rounded-lg px-3 py-1.5 text-sm font-semibold hover:bg-red-100">
              <LogOut size={14} /> Logout
            </button>
          </form>
        </div>
      </nav>

      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">Auditor Dashboard</h1>
        </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent System Audit Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audit logs found.</p>
          ) : (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
                  <tr>
                    <th scope="col" className="px-6 py-3">Timestamp</th>
                    <th scope="col" className="px-6 py-3">Action</th>
                    <th scope="col" className="px-6 py-3">User</th>
                    <th scope="col" className="px-6 py-3">Payload Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((log) => (
                    <tr key={log.id} className="bg-white dark:bg-gray-950">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {format(new Date(log.createdAt), "MMM d, yyyy HH:mm:ss")}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-900/20 dark:text-blue-400 dark:ring-blue-900/50">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {log.user?.name || "System"} <br/>
                        <span className="text-xs text-muted-foreground">{log.user?.email || ""}</span>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate" title={JSON.stringify(log.payload)}>
                        <code>{JSON.stringify(log.payload)}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
