import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Leaf, Globe, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { apiRequest } from "@/lib/queryClient";
import VoiceAssistant from "@/components/voice-assistant";
import QuickActions from "@/components/quick-actions";
import WeatherWidget from "@/components/weather-widget";
import RecentAdvisories from "@/components/recent-advisories";
import SoilHealthCard from "@/components/soil-health-card";
import CameraModal from "@/components/camera-modal";
import BottomNavigation from "@/components/bottom-navigation";

interface HomeProps {
  onLanguageToggle: () => void;
  userId?: string;
}

export default function Home({ onLanguageToggle, userId }: HomeProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('home');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<string>('Delhi');

  // Get user location for weather
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            // Use reverse geocoding or default to a major city
            // For now, we'll use a default location
            setUserLocation('Delhi');
          } catch (error) {
            console.log('Location error:', error);
          }
        },
        (error) => {
          console.log('Geolocation error:', error);
        }
      );
    }
  }, []);

  const handleScanCrop = () => {
    setIsCameraOpen(true);
  };

  const handleSoilHealth = () => {
    // Scroll to soil health card or navigate to dedicated page
    const soilSection = document.querySelector('[data-testid="soil-card-title"]');
    soilSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleWeather = () => {
    // Scroll to weather widget or navigate to dedicated page
    const weatherSection = document.querySelector('[data-testid="weather-title"]');
    weatherSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleMarket = () => {
    // TODO: Implement market price functionality
    console.log('Market prices feature coming soon');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <>
            <VoiceAssistant userId={userId} />
            <QuickActions
              onScanCrop={handleScanCrop}
              onSoilHealth={handleSoilHealth}
              onWeather={handleWeather}
              onMarket={handleMarket}
            />
            <WeatherWidget location={userLocation} />
            <RecentAdvisories userId={userId} />
            <SoilHealthCard userId={userId} />
          </>
        );
      case 'voice':
        return (
          <div className="p-4">
            <VoiceAssistant userId={userId} />
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4">{t('voice_queries_history') || 'Voice Query History'}</h3>
              <div className="text-center text-muted-foreground">
                <p>Previous voice queries will appear here</p>
              </div>
            </div>
          </div>
        );
      case 'history':
        return (
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-4">{t('history') || 'History'}</h3>
            <RecentAdvisories userId={userId} limit={20} />
            <div className="mt-6">
              <SoilHealthCard userId={userId} />
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="p-4">
            <h3 className="text-lg font-semibold mb-4">{t('settings') || 'Settings'}</h3>
            <div className="space-y-4">
              <div className="p-4 bg-card rounded-lg border">
                <h4 className="font-medium mb-2">Language</h4>
                <Button onClick={onLanguageToggle} variant="outline" size="sm">
                  <Globe className="w-4 h-4 mr-2" />
                  Change Language
                </Button>
              </div>
              <div className="p-4 bg-card rounded-lg border">
                <h4 className="font-medium mb-2">Profile</h4>
                <p className="text-sm text-muted-foreground">Manage your profile information</p>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <>
            <VoiceAssistant userId={userId} />
            <QuickActions
              onScanCrop={handleScanCrop}
              onSoilHealth={handleSoilHealth}
              onWeather={handleWeather}
              onMarket={handleMarket}
            />
            <WeatherWidget location={userLocation} />
            <RecentAdvisories userId={userId} />
            <SoilHealthCard userId={userId} />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 shadow-lg" data-testid="app-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Leaf className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold" data-testid="app-title">KisanMitra</h1>
              <p className="text-sm opacity-90" data-testid="app-tagline">{t('tagline')}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onLanguageToggle}
              className="bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground"
              data-testid="language-toggle"
            >
              <Globe className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground"
              data-testid="profile-btn"
            >
              <User className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20">
        {renderTabContent()}
      </main>

      {/* Camera Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        userId={userId}
      />

      {/* Bottom Navigation */}
      <BottomNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onCameraOpen={handleScanCrop}
      />
    </div>
  );
}
