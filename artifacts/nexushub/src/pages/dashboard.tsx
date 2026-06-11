import React from "react";
import { useGetPlatformStats, useGetRecentActivity, getGetPlatformStatsQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Activity, Users, Boxes, Zap } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetPlatformStats({
    query: {
      queryKey: getGetPlatformStatsQueryKey()
    }
  });

  const { data: activity, isLoading: activityLoading } = useGetRecentActivity({
    query: {
      queryKey: getGetRecentActivityQueryKey()
    }
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight uppercase border-b border-primary/30 pb-2 inline-block">Command Center</h1>
        <p className="text-muted-foreground font-mono mt-2 text-sm">System Overview & Diagnostics</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 bg-card border-border" />)}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users" value={stats.totalUsers.toLocaleString()} icon={Users} trend="+12.5%" />
          <StatCard title="Active Projects" value={stats.totalProjects.toLocaleString()} icon={Boxes} trend="+5.2%" />
          <StatCard title="Live Sessions" value={stats.activeSessions.toLocaleString()} icon={Zap} trend="+18.1%" />
          <StatCard title="Domains Active" value={stats.domainsActive.toString()} icon={Activity} />
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-card/40 border-primary/20 backdrop-blur-sm">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="font-mono text-lg flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {activityLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full bg-muted/50" />)}
              </div>
            ) : activity && activity.length > 0 ? (
              <div className="space-y-4">
                {activity.map((item, index) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    key={item.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-black/40 border border-white/5 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-2 h-2 mt-2 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary)]" />
                      <div>
                        <p className="font-mono text-sm text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                      </div>
                    </div>
                    <div className="mt-2 sm:mt-0 text-right">
                      <span className="inline-block px-2 py-1 bg-primary/10 text-primary border border-primary/20 rounded text-[10px] uppercase font-mono tracking-wider">
                        {item.domain}
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-2 font-mono">
                        {format(new Date(item.timestamp), "HH:mm:ss.SSS")}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground font-mono text-sm">No recent activity detected.</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/40 border-secondary/20 backdrop-blur-sm">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="font-mono text-lg text-secondary">Domain Status</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {statsLoading ? (
              <Skeleton className="h-64 w-full bg-muted/50" />
            ) : stats?.domainBreakdown ? (
              <div className="space-y-6">
                {stats.domainBreakdown.map((domain, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-foreground uppercase">{domain.domain}</span>
                      <span className="text-muted-foreground">{domain.count} nodes</span>
                    </div>
                    <div className="h-1.5 w-full bg-black/60 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (domain.count / stats.totalProjects) * 100)}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        className="h-full bg-secondary"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend }: { title: string, value: string | number, icon: any, trend?: string }) {
  return (
    <Card className="bg-card/40 border-white/10 hover:border-primary/50 transition-colors backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{title}</CardTitle>
        <Icon className="w-4 h-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-mono text-foreground">{value}</div>
        {trend && (
          <p className="text-xs text-primary mt-1 font-mono">{trend} from last cycle</p>
        )}
      </CardContent>
    </Card>
  );
}