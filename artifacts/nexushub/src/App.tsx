import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Quantum from "@/pages/quantum";
import Communities from "@/pages/communities";
import Assistant from "@/pages/assistant";
import Learning from "@/pages/learning";
import SmartCity from "@/pages/smartcity";
import Neural from "@/pages/neural";
import Biometric from "@/pages/biometric";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/quantum" component={Quantum} />
        <Route path="/communities" component={Communities} />
        <Route path="/assistant" component={Assistant} />
        <Route path="/learning" component={Learning} />
        <Route path="/smartcity" component={SmartCity} />
        <Route path="/neural" component={Neural} />
        <Route path="/biometric" component={Biometric} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;