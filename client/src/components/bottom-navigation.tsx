import { useState } from "react";
import { Home, Camera, Mic, History, Settings } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCameraOpen: () => void;
}

export default function BottomNavigation({ 
  activeTab, 
  onTabChange, 
  onCameraOpen 
}: BottomNavigationProps) {
  const { t } = useLanguage();

  const tabs = [
    {
      id: 'home',
      icon: Home,
      label: t('home'),
      onClick: () => onTabChange('home')
    },
    {
      id: 'scan',
      icon: Camera,
      label: t('scan'),
      onClick: onCameraOpen
    },
    {
      id: 'voice',
      icon: Mic,
      label: t('voice'),
      onClick: () => onTabChange('voice')
    },
    {
      id: 'history',
      icon: History,
      label: t('history'),
      onClick: () => onTabChange('history')
    },
    {
      id: 'settings',
      icon: Settings,
      label: t('settings'),
      onClick: () => onTabChange('settings')
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg" data-testid="bottom-navigation">
      <div className="flex items-center justify-around py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={tab.onClick}
              className={`flex flex-col items-center p-3 transition-colors ${
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-primary'
              }`}
              data-testid={`nav-${tab.id}`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
