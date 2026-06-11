import React, { useState } from "react";
import { useListQuantumProjects, useGetQuantumStats, useCreateQuantumProject, useJoinQuantumProject, getListQuantumProjectsQueryKey, getGetQuantumStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Cpu, Plus, Users, Zap, Terminal } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Quantum() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: projects, isLoading: projectsLoading } = useListQuantumProjects(undefined, { query: { queryKey: getListQuantumProjectsQueryKey() } });
  const { data: stats, isLoading: statsLoading } = useGetQuantumStats({ query: { queryKey: getGetQuantumStatsQueryKey() } });
  
  const joinMutation = useJoinQuantumProject();

  const handleJoin = (id: number) => {
    joinMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Project Joined", description: "You are now part of the research team." });
        queryClient.invalidateQueries({ queryKey: getListQuantumProjectsQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-chart-1 uppercase border-b border-chart-1/30 pb-2 inline-block flex items-center gap-3">
          <Cpu className="w-8 h-8" />
          Quantum Hub
        </h1>
        <p className="text-muted-foreground font-mono mt-2 text-sm">Distributed Qubit Processing & Research</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {statsLoading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 bg-card border-border" />)
        ) : stats ? (
          <>
            <StatCard title="Total Projects" value={stats.totalProjects} />
            <StatCard title="Active Projects" value={stats.activeProjects} />
            <StatCard title="Total Members" value={stats.totalMembers} />
            <StatCard title="Simulator Hours" value={stats.simulatorHours} />
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-mono text-foreground uppercase tracking-widest">Active Research</h2>
            <Button variant="outline" className="font-mono text-xs text-chart-1 border-chart-1/50 hover:bg-chart-1/10">
              <Plus className="w-3 h-3 mr-2" /> New Project
            </Button>
          </div>
          
          {projectsLoading ? (
            <div className="space-y-4">
               {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 bg-card border-border" />)}
            </div>
          ) : projects?.map((project, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={project.id}
            >
              <Card className="bg-card/40 border-white/5 hover:border-chart-1/40 transition-all backdrop-blur-sm group">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="font-mono text-lg text-chart-1">{project.title}</CardTitle>
                      <CardDescription className="text-muted-foreground mt-1 font-mono text-xs">{project.description}</CardDescription>
                    </div>
                    <span className="px-2 py-1 bg-chart-1/10 text-chart-1 text-[10px] font-mono border border-chart-1/20 rounded uppercase">
                      {project.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="flex justify-between items-center">
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                      <Users className="w-3 h-3 text-chart-1" />
                      {project.memberCount}
                    </div>
                    {project.qubits && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                        <Zap className="w-3 h-3 text-chart-1" />
                        {project.qubits} Qubits
                      </div>
                    )}
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-7 text-xs font-mono border border-chart-1/20 hover:bg-chart-1/20 text-chart-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleJoin(project.id)}
                    disabled={joinMutation.isPending}
                  >
                    Join Team
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div>
          <Card className="bg-card/40 border-chart-1/20 backdrop-blur-sm sticky top-24">
            <CardHeader>
              <CardTitle className="font-mono text-sm text-chart-1 uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4" /> Top Simulators
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.topSimulators?.map((sim, i) => (
                <div key={i} className="mb-4 last:mb-0">
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span>{sim.name}</span>
                    <span className="text-muted-foreground">{sim.count} uses</span>
                  </div>
                  <div className="h-1 bg-black rounded-full overflow-hidden">
                    <div className="h-full bg-chart-1" style={{ width: `${(sim.count / (stats.topSimulators?.[0]?.count || 1)) * 100}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: string | number }) {
  return (
    <Card className="bg-card/40 border-white/5 backdrop-blur-sm">
      <CardContent className="pt-6">
        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
        <p className="text-2xl font-mono text-foreground">{value}</p>
      </CardContent>
    </Card>
  );
}