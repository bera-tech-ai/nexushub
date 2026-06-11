import React from "react";
import { useListNeuralApps, useStartNeuralSession, getListNeuralAppsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Zap, ActivitySquare, RadioReceiver, Network } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Neural() {
  const { toast } = useToast();
  const { data: apps, isLoading } = useListNeuralApps({ query: { queryKey: getListNeuralAppsQueryKey() } });
  
  const startMutation = useStartNeuralSession();

  const handleStart = (appId: number) => {
    startMutation.mutate({ data: { appId } }, {
      onSuccess: () => {
        toast({ title: "BCI Session Initiated", description: "Calibrating neural interface patterns..." });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-chart-1 uppercase border-b border-chart-1/30 pb-2 inline-block flex items-center gap-3">
          <Zap className="w-8 h-8" />
          Neural Interface
        </h1>
        <p className="text-muted-foreground font-mono mt-2 text-sm">Direct Brain-Computer Interface Applications</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 bg-card border-border" />)
        ) : apps?.map((app, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={app.id}
          >
            <Card className="bg-card/40 border-white/5 hover:border-chart-1/40 transition-all backdrop-blur-sm group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-chart-1/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <div className="w-8 h-8 rounded bg-chart-1/10 flex items-center justify-center border border-chart-1/20">
                    <ActivitySquare className="w-4 h-4 text-chart-1" />
                  </div>
                  <span className={`px-2 py-1 text-[10px] font-mono border rounded uppercase ${app.status === 'stable' ? 'bg-chart-3/10 text-chart-3 border-chart-3/30' : 'bg-chart-4/10 text-chart-4 border-chart-4/30'}`}>
                    {app.status}
                  </span>
                </div>
                <CardTitle className="font-mono text-lg text-foreground">{app.name}</CardTitle>
                <CardDescription className="text-xs font-mono mt-1 line-clamp-2">
                  {app.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="flex flex-col gap-4 mt-2">
                  <div className="flex justify-between items-center text-xs font-mono text-muted-foreground">
                    <div className="flex items-center gap-1"><RadioReceiver className="w-3 h-3" /> {app.signalType}</div>
                    <div className="flex items-center gap-1"><Network className="w-3 h-3" /> {app.latencyMs}ms latency</div>
                  </div>
                  <Button 
                    className="w-full font-mono text-xs bg-chart-1/10 hover:bg-chart-1/20 text-chart-1 border border-chart-1/50"
                    onClick={() => handleStart(app.id)}
                    disabled={startMutation.isPending}
                  >
                    <Zap className="w-3 h-3 mr-2" /> Initialize BCI Link
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}