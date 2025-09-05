import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/hooks/use-language";
import LanguageSelector from "@/components/language-selector";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

function Router() {
  const [showLanguageSelector, setShowLanguageSelector] = useState(() => {
    // Show language selector if no language is stored
    return !localStorage.getItem('kisanmitra-language');
  });
  
  const [userId] = useState(() => {
    // In a real app, this would come from authentication
    // For demo purposes, we'll generate or retrieve a demo user ID
    let storedUserId = localStorage.getItem('kisanmitra-user-id');
    if (!storedUserId) {
      storedUserId = 'demo-user-' + Date.now();
      localStorage.setItem('kisanmitra-user-id', storedUserId);
    }
    return storedUserId;
  });

  return (
    <>
      <LanguageSelector
        isOpen={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />
      
      <Switch>
        <Route path="/">
          <Home 
            onLanguageToggle={() => setShowLanguageSelector(true)}
            userId={userId}
          />
        </Route>
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <Toaster />
          <Router />
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
