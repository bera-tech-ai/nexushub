import React, { useState } from "react";
import { useListBiometricProfiles, useGetBiometricStats, useVerifyBiometric, getListBiometricProfilesQueryKey, getGetBiometricStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint, Shield, ScanFace, Eye, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Biometric() {
  const { toast } = useToast();
  const { data: profiles, isLoading: profilesLoading } = useListBiometricProfiles({ query: { queryKey: getListBiometricProfilesQueryKey() } });
  const { data: stats, isLoading: statsLoading } = useGetBiometricStats({ query: { queryKey: getGetBiometricStatsQueryKey() } });
  
  const verifyMutation = useVerifyBiometric();
  const [verificationResult, setVerificationResult] = useState<{ id: number, success: boolean, confidence: number } | null>(null);

  const handleVerify = (id: number, type: string) => {
    verifyMutation.mutate({ data: { profileId: id, biometricType: type } }, {
      onSuccess: (res) => {
        setVerificationResult({ id, success: res.success, confidence: res.confidence });
        if (res.success) {
          toast({ title: "Verification Successful", description: `Identity confirmed with ${(res.confidence * 100).toFixed(1)}% confidence.` });
        } else {
          toast({ variant: "destructive", title: "Verification Failed", description: "Identity mismatch detected." });
        }
        
        setTimeout(() => setVerificationResult(null), 3000);
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-chart-2 uppercase border-b border-chart-2/30 pb-2 inline-block flex items-center gap-3">
          <Fingerprint className="w-8 h-8" />
          Bio-Security
        </h1>
        <p className="text-muted-foreground font-mono mt-2 text-sm">Identity Verification & Access Control</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statsLoading ? (
           Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 bg-card border-border" />)
        ) : stats ? (
          <>
            <StatCard title="Total Profiles" value={stats.totalProfiles} />
            <StatCard title="Verifications" value={stats.totalVerifications.toLocaleString()} />
            <StatCard title="Avg Confidence" value={`${(stats.avgConfidence * 100).toFixed(1)}%`} />
            <StatCard title="Success Rate" value={`${(stats.successRate * 100).toFixed(1)}%`} />
          </>
        ) : null}
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-mono uppercase tracking-widest text-muted-foreground mb-4">Security Clearance Database</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profilesLoading ? (
            Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 bg-card border-border" />)
          ) : profiles?.map((profile, i) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              key={profile.id}
            >
              <Card className="bg-card/40 border-white/5 hover:border-chart-2/40 transition-all backdrop-blur-sm relative overflow-hidden">
                
                <AnimatePresence>
                  {verificationResult?.id === profile.id && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`absolute inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md ${verificationResult.success ? 'bg-chart-3/20 border-chart-3' : 'bg-destructive/20 border-destructive'} border-2 rounded-xl`}
                    >
                      {verificationResult.success ? (
                        <CheckCircle2 className="w-12 h-12 text-chart-3 mb-2" />
                      ) : (
                        <XCircle className="w-12 h-12 text-destructive mb-2" />
                      )}
                      <span className="font-mono font-bold text-lg">{verificationResult.success ? 'CLEARED' : 'DENIED'}</span>
                      <span className="font-mono text-xs mt-1">CONF: {(verificationResult.confidence * 100).toFixed(1)}%</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <CardHeader className="pb-2 border-b border-border/50">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="font-mono text-base text-foreground">{profile.name}</CardTitle>
                      <CardDescription className="text-[10px] font-mono mt-1 opacity-70">
                        {profile.email}
                      </CardDescription>
                    </div>
                    <span className="px-2 py-1 bg-chart-2/10 text-chart-2 text-[10px] font-mono border border-chart-2/20 rounded uppercase flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Lvl {profile.securityLevel}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {profile.biometricTypes.map(type => (
                      <span key={type} className="text-[10px] font-mono bg-black/40 border border-white/10 px-2 py-1 rounded flex items-center gap-1">
                        {type === 'fingerprint' && <Fingerprint className="w-3 h-3" />}
                        {type === 'facial' && <ScanFace className="w-3 h-3" />}
                        {type === 'retina' && <Eye className="w-3 h-3" />}
                        {type}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm"
                      className="flex-1 font-mono text-xs bg-chart-2/10 hover:bg-chart-2/20 text-chart-2 border border-chart-2/50"
                      onClick={() => handleVerify(profile.id, profile.biometricTypes[0])}
                      disabled={verifyMutation.isPending && verifyMutation.variables?.data.profileId === profile.id}
                    >
                      Init Scan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: string | number }) {
  return (
    <Card className="bg-card/40 border-white/5 backdrop-blur-sm">
      <CardContent className="p-4">
        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">{title}</p>
        <p className="text-2xl font-mono text-chart-2">{value}</p>
      </CardContent>
    </Card>
  );
}