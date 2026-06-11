import React, { useState } from "react";
import { useListSimulations, useGetCityMetrics, useRunSimulation, useGetSimulation, getListSimulationsQueryKey, getGetCityMetricsQueryKey, getGetSimulationQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Building2, Activity, Play, BarChart3, Wind, Zap, Car } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

export default function SmartCity() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [activeSimId, setActiveSimId] = useState<number | null>(null);
  
  const { data: metrics, isLoading: metricsLoading } = useGetCityMetrics({ query: { queryKey: getGetCityMetricsQueryKey() } });
  const { data: simulations, isLoading: simsLoading } = useListSimulations({ query: { queryKey: getListSimulationsQueryKey() } });
  
  const { data: activeSimResult, isLoading: activeSimLoading } = useGetSimulation(activeSimId!, {
    query: {
      enabled: !!activeSimId,
      queryKey: getGetSimulationQueryKey(activeSimId!)
    }
  });

  const runMutation = useRunSimulation();

  const handleRun = (id: number) => {
    runMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Simulation Running", description: "Processing multi-agent urban dynamics." });
        setActiveSimId(id);
        queryClient.invalidateQueries({ queryKey: getGetSimulationQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListSimulationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCityMetricsQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-chart-5 uppercase border-b border-chart-5/30 pb-2 inline-block flex items-center gap-3">
          <Building2 className="w-8 h-8" />
          Smart City Simulation
        </h1>
        <p className="text-muted-foreground font-mono mt-2 text-sm">Urban Dynamics & Resource Optimization</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metricsLoading ? (
           Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 bg-card border-border" />)
        ) : metrics ? (
          <>
            <MetricCard title="Active Sims" value={metrics.activeSimulations} icon={Activity} />
            <MetricCard title="Avg Traffic Score" value={`${metrics.avgTrafficScore.toFixed(1)}/100`} icon={Car} />
            <MetricCard title="Sustainability" value={`${metrics.avgSustainabilityScore.toFixed(1)}/100`} icon={Wind} />
            <MetricCard title="CO2 Reduction" value={`${metrics.co2ReductionPct?.toFixed(1)}%`} icon={Zap} />
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="space-y-4">
          <h2 className="text-sm font-mono uppercase tracking-widest text-muted-foreground mb-4">Saved Simulations</h2>
          {simsLoading ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 bg-card border-border" />)
          ) : simulations?.map((sim, i) => (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              key={sim.id}
            >
              <Card 
                className={`bg-card/40 transition-all cursor-pointer ${activeSimId === sim.id ? 'border-chart-5 shadow-[0_0_15px_rgba(var(--color-chart-5),0.2)]' : 'border-white/5 hover:border-chart-5/30'}`}
                onClick={() => setActiveSimId(sim.id)}
              >
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className={`font-mono text-base ${activeSimId === sim.id ? 'text-chart-5' : 'text-foreground'}`}>
                      {sim.name}
                    </CardTitle>
                    <span className="text-[10px] font-mono text-muted-foreground">{sim.cityName}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs font-mono text-muted-foreground">Pop: {sim.population?.toLocaleString() || 'N/A'}</span>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-7 text-xs font-mono border-chart-5/30 text-chart-5 hover:bg-chart-5/10"
                      onClick={(e) => { e.stopPropagation(); handleRun(sim.id); }}
                      disabled={runMutation.isPending}
                    >
                      <Play className="w-3 h-3 mr-1" /> Run
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="xl:col-span-2">
          {activeSimId ? (
            activeSimLoading ? (
               <Skeleton className="h-[600px] w-full bg-card/40 border border-border rounded-xl" />
            ) : activeSimResult ? (
              <Card className="bg-card/40 border-chart-5/20 backdrop-blur-sm h-full flex flex-col">
                <CardHeader className="border-b border-border/50 pb-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="font-mono text-lg text-chart-5 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Simulation Results
                    </CardTitle>
                    <div className="flex gap-4">
                      <div className="text-center">
                        <p className="text-[10px] uppercase font-mono text-muted-foreground">Traffic</p>
                        <p className="font-mono text-sm">{activeSimResult.trafficScore}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] uppercase font-mono text-muted-foreground">Energy</p>
                        <p className="font-mono text-sm">{activeSimResult.energyEfficiency}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] uppercase font-mono text-muted-foreground">Wellbeing</p>
                        <p className="font-mono text-sm">{activeSimResult.wellbeingScore}</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 flex-1 flex flex-col gap-6">
                  {activeSimResult.timeSeriesData && activeSimResult.timeSeriesData.length > 0 && (
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={activeSimResult.timeSeriesData}>
                          <defs>
                            <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                          <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(val) => `${val}h`} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', fontFamily: 'var(--app-font-mono)', fontSize: '12px' }}
                            itemStyle={{ color: 'hsl(var(--foreground))' }}
                          />
                          <Area type="monotone" dataKey="traffic" stroke="hsl(var(--chart-5))" fillOpacity={1} fill="url(#colorTraffic)" name="Traffic Load" />
                          <Area type="monotone" dataKey="energy" stroke="hsl(var(--chart-3))" fillOpacity={1} fill="url(#colorEnergy)" name="Energy Demand" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  <div className="mt-auto">
                    <h3 className="font-mono text-sm text-muted-foreground uppercase mb-3 border-b border-border/50 pb-1">AI Recommendations</h3>
                    <ul className="space-y-2">
                      {activeSimResult.recommendations?.map((rec, i) => (
                        <li key={i} className="flex gap-3 text-sm font-mono items-start">
                          <div className="w-1.5 h-1.5 rounded-full bg-chart-5 mt-1.5 shrink-0" />
                          <span className="text-foreground/90">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ) : null
          ) : (
            <div className="h-full min-h-[400px] border border-dashed border-border/50 rounded-xl flex items-center justify-center text-muted-foreground font-mono text-sm uppercase flex-col gap-4">
              <Activity className="w-12 h-12 text-muted-foreground/30" />
              Select a simulation to view telemetrics
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon }: { title: string, value: string | number, icon: any }) {
  return (
    <Card className="bg-card/40 border-white/5 backdrop-blur-sm">
      <CardContent className="p-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">{title}</p>
          <p className="text-xl font-mono text-chart-5">{value}</p>
        </div>
        <Icon className="w-5 h-5 text-chart-5 opacity-50" />
      </CardContent>
    </Card>
  );
}