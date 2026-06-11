import React, { useState } from "react";
import { useListCommunities, useListProposals, useVoteOnProposal, getListCommunitiesQueryKey, getListProposalsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Coins, Vote, Building2, ThumbsUp, ThumbsDown, CheckCircle2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

export default function Communities() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: communities, isLoading } = useListCommunities({ query: { queryKey: getListCommunitiesQueryKey() } });
  
  const [activeCommunity, setActiveCommunity] = useState<number | null>(null);

  const { data: proposals, isLoading: proposalsLoading } = useListProposals(activeCommunity!, {
    query: {
      enabled: !!activeCommunity,
      queryKey: getListProposalsQueryKey(activeCommunity!)
    }
  });

  const voteMutation = useVoteOnProposal();

  const handleVote = (proposalId: number, voteType: 'for' | 'against') => {
    if (!activeCommunity) return;
    voteMutation.mutate({ id: activeCommunity, proposalId, data: { vote: voteType } }, {
      onSuccess: () => {
        toast({ title: "Vote Cast", description: `Your vote "${voteType}" has been recorded on chain.` });
        queryClient.invalidateQueries({ queryKey: getListProposalsQueryKey(activeCommunity) });
        queryClient.invalidateQueries({ queryKey: getListCommunitiesQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-chart-2 uppercase border-b border-chart-2/30 pb-2 inline-block flex items-center gap-3">
          <Users className="w-8 h-8" />
          DAO Governance
        </h1>
        <p className="text-muted-foreground font-mono mt-2 text-sm">Decentralized Communities & Voting</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <h2 className="text-sm font-mono uppercase tracking-widest text-muted-foreground mb-4">Active DAOs</h2>
          {isLoading ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 bg-card border-border" />)
          ) : communities?.map((community, i) => (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              key={community.id}
            >
              <Card 
                className={`bg-card/40 transition-all cursor-pointer ${activeCommunity === community.id ? 'border-chart-2 shadow-[0_0_15px_rgba(var(--color-chart-2),0.15)]' : 'border-white/5 hover:border-chart-2/30'}`}
                onClick={() => setActiveCommunity(community.id)}
              >
                <CardHeader className="pb-2">
                  <CardTitle className={`font-mono text-base flex items-center gap-2 ${activeCommunity === community.id ? 'text-chart-2' : 'text-foreground'}`}>
                    <Building2 className="w-4 h-4" />
                    {community.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50">
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Members</p>
                      <p className="text-xs font-mono text-foreground">{community.memberCount}</p>
                    </div>
                    <div className="text-center border-x border-border/50">
                      <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Props</p>
                      <p className="text-xs font-mono text-foreground">{community.proposalCount}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground uppercase font-mono mb-1">Treasury</p>
                      <p className="text-xs font-mono text-chart-2">{community.treasuryBalance}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-2">
          {activeCommunity ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-mono uppercase tracking-widest text-chart-2">Governance Proposals</h2>
              </div>
              
              {proposalsLoading ? (
                 Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 bg-card border-border" />)
              ) : proposals?.length === 0 ? (
                <div className="h-64 border border-dashed border-border/50 rounded-xl flex items-center justify-center text-muted-foreground font-mono text-sm uppercase flex-col gap-4">
                  <Vote className="w-12 h-12 opacity-20 text-chart-2" />
                  No active proposals
                </div>
              ) : proposals?.map((proposal, i) => {
                const totalVotes = proposal.votesFor + proposal.votesAgainst;
                const forPercentage = totalVotes > 0 ? (proposal.votesFor / totalVotes) * 100 : 0;
                
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={proposal.id}
                  >
                    <Card className="bg-card/40 border-white/5 backdrop-blur-sm relative overflow-hidden">
                      {proposal.status !== 'active' && (
                        <div className="absolute top-4 right-4 flex items-center gap-1 text-[10px] font-mono uppercase bg-black/40 px-2 py-1 rounded border border-white/10">
                          <CheckCircle2 className="w-3 h-3 text-muted-foreground" />
                          {proposal.status}
                        </div>
                      )}
                      <CardHeader className="pb-2">
                        <CardTitle className="font-mono text-lg text-foreground w-5/6">{proposal.title}</CardTitle>
                        <CardDescription className="text-xs font-mono mt-2">
                          {proposal.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="mt-4 space-y-4">
                          <div>
                            <div className="flex justify-between text-xs font-mono mb-2">
                              <span className="text-chart-2">FOR ({proposal.votesFor})</span>
                              <span className="text-destructive">AGAINST ({proposal.votesAgainst})</span>
                            </div>
                            <div className="h-2 w-full bg-destructive/20 rounded-full overflow-hidden flex">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${forPercentage}%` }}
                                transition={{ duration: 1 }}
                                className="h-full bg-chart-2"
                              />
                              <div className="h-full bg-destructive flex-1" />
                            </div>
                          </div>
                          
                          {proposal.status === 'active' && (
                            <div className="flex gap-2 pt-2">
                              <Button 
                                className="flex-1 font-mono text-xs bg-chart-2/10 hover:bg-chart-2/20 text-chart-2 border border-chart-2/50"
                                onClick={() => handleVote(proposal.id, 'for')}
                                disabled={voteMutation.isPending}
                              >
                                <ThumbsUp className="w-3 h-3 mr-2" /> VOTE FOR
                              </Button>
                              <Button 
                                className="flex-1 font-mono text-xs bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/50"
                                onClick={() => handleVote(proposal.id, 'against')}
                                disabled={voteMutation.isPending}
                              >
                                <ThumbsDown className="w-3 h-3 mr-2" /> VOTE AGAINST
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="h-full min-h-[400px] border border-dashed border-border/50 rounded-xl flex items-center justify-center text-muted-foreground font-mono text-sm uppercase flex-col gap-4">
              <Building2 className="w-12 h-12 opacity-20" />
              Select a DAO to view proposals
            </div>
          )}
        </div>
      </div>
    </div>
  );
}