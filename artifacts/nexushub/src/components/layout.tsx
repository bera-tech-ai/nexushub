import React from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Terminal, 
  Cpu, 
  Users, 
  MessageSquare, 
  BrainCircuit, 
  Building2, 
  Zap, 
  Fingerprint
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "Command Center", icon: Terminal },
  { href: "/quantum", label: "Quantum Hub", icon: Cpu },
  { href: "/communities", label: "DAO Governance", icon: Users },
  { href: "/assistant", label: "AI Assistant", icon: MessageSquare },
  { href: "/learning", label: "XR Learning", icon: BrainCircuit },
  { href: "/smartcity", label: "Urban Simulation", icon: Building2 },
  { href: "/neural", label: "Neural Apps", icon: Zap },
  { href: "/biometric", label: "Bio-Security", icon: Fingerprint },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen bg-background text-foreground flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-border bg-card/50 backdrop-blur-xl flex flex-col hidden md:flex sticky top-0 h-screen">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center border border-primary">
              <Terminal className="w-5 h-5 text-primary" />
            </div>
            <span className="font-mono font-bold tracking-wider text-lg uppercase">NexusHub</span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-3 rounded-md px-3 font-mono text-sm tracking-tight",
                      isActive ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary/20 border border-secondary flex items-center justify-center">
              <span className="text-secondary font-mono text-xs">SYS</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-mono text-foreground">Admin Ops</span>
              <span className="text-xs font-mono text-muted-foreground">Status: Online</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden border-b border-border bg-card/50 backdrop-blur-xl p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center border border-primary">
            <Terminal className="w-3 h-3 text-primary" />
          </div>
          <span className="font-mono font-bold tracking-wider uppercase">NexusHub</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
        <div className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}