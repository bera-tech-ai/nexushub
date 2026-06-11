import React, { useState } from "react";
import { useListLearningModules, useGetLearningStats, useEnrollInModule, getListLearningModulesQueryKey, getGetLearningStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { BrainCircuit, Play, BookOpen, Star, Clock, Trophy } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Learning() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState({ category: "", difficulty: "" });
  
  const { data: modules, isLoading: modulesLoading } = useListLearningModules(
    filter.category || filter.difficulty ? filter : undefined,
    { query: { queryKey: getListLearningModulesQueryKey(filter.category || filter.difficulty ? filter : undefined) } }
  );
  
  const { data: stats, isLoading: statsLoading } = useGetLearningStats({ query: { queryKey: getGetLearningStatsQueryKey() } });
  
  const enrollMutation = useEnrollInModule();

  const handleEnroll = (id: number) => {
    enrollMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Module Enrolled", description: "XR environment preparing for launch." });
        queryClient.invalidateQueries({ queryKey: getListLearningModulesQueryKey(filter.category || filter.difficulty ? filter : undefined) });
        queryClient.invalidateQueries({ queryKey: getGetLearningStatsQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-chart-4 uppercase border-b border-chart-4/30 pb-2 inline-block flex items-center gap-3">
          <BrainCircuit className="w-8 h-8" />
          XR Learning
        </h1>
        <p className="text-muted-foreground font-mono mt-2 text-sm">Immersive Mixed Reality Educational Modules</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {statsLoading ? (
           Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-24 bg-card border-border" />)
        ) : stats ? (
          <>
            <StatCard title="Total Modules" value={stats.totalModules} icon={BookOpen} />
            <StatCard title="Total Enrollments" value={stats.totalEnrollments} icon={UsersIcon} />
            <StatCard title="Avg Rating" value={stats.avgRating.toFixed(1)} icon={Star} />
          </>
        ) : null}
      </div>

      <div className="flex gap-2">
        {/* Filters */}
        <div className="flex gap-2">
          {["Beginner", "Intermediate", "Advanced"].map(diff => (
            <Button
              key={diff}
              variant={filter.difficulty === diff ? "secondary" : "outline"}
              size="sm"
              onClick={() => setFilter(prev => ({ ...prev, difficulty: prev.difficulty === diff ? "" : diff }))}
              className={`font-mono text-xs ${filter.difficulty === diff ? 'bg-chart-4/20 text-chart-4 border-chart-4/50' : 'border-white/10 hover:border-chart-4/30'}`}
            >
              {diff}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modulesLoading ? (
           Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 bg-card border-border" />)
        ) : modules?.map((mod, i) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            key={mod.id}
          >
            <Card className="bg-card/40 border-white/5 hover:border-chart-4/40 transition-all backdrop-blur-sm h-full flex flex-col group">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-1 bg-chart-4/10 text-chart-4 text-[10px] font-mono border border-chart-4/20 rounded uppercase">
                    {mod.category}
                  </span>
                  <div className="flex items-center gap-1 text-chart-4 font-mono text-xs">
                    <Star className="w-3 h-3 fill-chart-4" />
                    {mod.rating?.toFixed(1) || 'New'}
                  </div>
                </div>
                <CardTitle className="font-mono text-lg text-foreground group-hover:text-chart-4 transition-colors">{mod.title}</CardTitle>
                <CardDescription className="text-xs font-mono mt-2 line-clamp-2">
                  {mod.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto pt-4 border-t border-border/50">
                <div className="flex justify-between items-center mb-4 text-xs font-mono text-muted-foreground">
                  <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {mod.duration}m</div>
                  <div className="flex items-center gap-1"><Trophy className="w-3 h-3" /> {mod.difficulty}</div>
                  {mod.xrType && <div className="flex items-center gap-1"><BrainCircuit className="w-3 h-3" /> {mod.xrType}</div>}
                </div>
                <Button 
                  className="w-full font-mono text-xs bg-chart-4/10 hover:bg-chart-4/20 text-chart-4 border border-chart-4/50 transition-all"
                  onClick={() => handleEnroll(mod.id)}
                  disabled={enrollMutation.isPending}
                >
                  <Play className="w-3 h-3 mr-2" />
                  Initialize Module
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon }: { title: string, value: string | number, icon: any }) {
  return (
    <Card className="bg-card/40 border-white/5 backdrop-blur-sm">
      <CardContent className="pt-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
          <p className="text-2xl font-mono text-chart-4">{value}</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-chart-4/10 flex items-center justify-center border border-chart-4/20">
          <Icon className="w-5 h-5 text-chart-4" />
        </div>
      </CardContent>
    </Card>
  );
}

function UsersIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  );
}