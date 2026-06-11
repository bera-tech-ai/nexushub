import React, { useState } from "react";
import { useListConversations, useListMessages, useSendMessage, getListConversationsQueryKey, getListMessagesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import { MessageSquare, Bot, User, Send, Network } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Assistant() {
  const queryClient = useQueryClient();
  const { data: conversations, isLoading: convLoading } = useListConversations({ query: { queryKey: getListConversationsQueryKey() } });
  const [activeConv, setActiveConv] = useState<number | null>(null);
  
  const { data: messages, isLoading: msgLoading } = useListMessages(activeConv!, { 
    query: { 
      enabled: !!activeConv,
      queryKey: getListMessagesQueryKey(activeConv!)
    } 
  });

  const [input, setInput] = useState("");
  const sendMutation = useSendMessage();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeConv) return;
    
    sendMutation.mutate({ id: activeConv, data: { content: input } }, {
      onSuccess: () => {
        setInput("");
        queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey(activeConv) });
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
      }
    });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      <div>
        <h1 className="text-3xl font-mono font-bold tracking-tight text-chart-3 uppercase border-b border-chart-3/30 pb-2 inline-block flex items-center gap-3">
          <Network className="w-8 h-8" />
          AI Assistant
        </h1>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6 min-h-0">
        <Card className="bg-card/40 border-white/5 backdrop-blur-sm flex flex-col">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="font-mono text-sm uppercase text-chart-3 tracking-widest">Sessions</CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-2">
              {conversations?.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConv(conv.id)}
                  className={`w-full text-left p-3 rounded-md font-mono text-xs transition-colors border ${activeConv === conv.id ? 'bg-chart-3/10 border-chart-3/50 text-chart-3' : 'bg-black/20 border-transparent hover:border-chart-3/20 text-muted-foreground'}`}
                >
                  <div className="font-bold truncate">{conv.title}</div>
                  <div className="text-[10px] mt-1 opacity-70 flex justify-between">
                    <span>{conv.domain}</span>
                    <span>{conv.messageCount} msgs</span>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </Card>

        <Card className="md:col-span-3 bg-card/40 border-chart-3/20 backdrop-blur-sm flex flex-col">
          {activeConv ? (
            <>
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages?.map((msg, i) => (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={msg.id}
                      className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                    >
                      <div className={`w-8 h-8 rounded shrink-0 flex items-center justify-center border ${msg.role === 'user' ? 'bg-primary/20 border-primary/50' : 'bg-chart-3/20 border-chart-3/50'}`}>
                        {msg.role === 'user' ? <User className="w-4 h-4 text-primary" /> : <Bot className="w-4 h-4 text-chart-3" />}
                      </div>
                      <div className={`p-3 rounded-lg max-w-[80%] text-sm font-mono leading-relaxed ${msg.role === 'user' ? 'bg-primary/10 border border-primary/20 text-foreground' : 'bg-black/40 border border-chart-3/20 text-muted-foreground'}`}>
                        {msg.content}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
              <div className="p-4 border-t border-chart-3/20 bg-black/20">
                <form onSubmit={handleSend} className="flex gap-2">
                  <Input 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Query system..." 
                    className="font-mono bg-black/40 border-chart-3/30 focus-visible:ring-chart-3"
                  />
                  <Button type="submit" disabled={sendMutation.isPending || !input.trim()} className="bg-chart-3 hover:bg-chart-3/80 text-black">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono text-sm uppercase tracking-widest flex-col gap-4">
              <Bot className="w-12 h-12 text-chart-3/20" />
              Select a session to interface
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}