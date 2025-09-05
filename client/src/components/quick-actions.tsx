import { Camera, Sprout, CloudSun, TrendingUp } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface QuickActionsProps {
  onScanCrop: () => void;
  onSoilHealth: () => void;
  onWeather: () => void;
  onMarket: () => void;
}

export default function QuickActions({ 
  onScanCrop, 
  onSoilHealth, 
  onWeather, 
  onMarket 
}: QuickActionsProps) {
  const { t } = useLanguage();

  const actions = [
    {
      icon: Camera,
      title: t('scan_crop'),
      subtitle: t('scan_subtitle'),
      color: 'primary',
      onClick: onScanCrop,
      testId: 'action-scan-crop'
    },
    {
      icon: Sprout,
      title: t('soil_health'),
      subtitle: t('soil_subtitle'),
      color: 'secondary',
      onClick: onSoilHealth,
      testId: 'action-soil-health'
    },
    {
      icon: CloudSun,
      title: t('weather'),
      subtitle: t('weather_subtitle'),
      color: 'accent',
      onClick: onWeather,
      testId: 'action-weather'
    },
    {
      icon: TrendingUp,
      title: t('market'),
      subtitle: t('market_subtitle'),
      color: 'primary',
      onClick: onMarket,
      testId: 'action-market'
    },
  ];

  return (
    <section className="p-4">
      <h3 className="text-lg font-semibold mb-4" data-testid="quick-actions-title">
        {t('quick_actions')}
      </h3>
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={action.onClick}
              className="bg-card p-6 rounded-xl shadow-lg border border-border hover:shadow-xl transition-shadow text-left"
              data-testid={action.testId}
            >
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 bg-${action.color}/10 rounded-full mb-3`}>
                  <Icon className={`w-6 h-6 text-${action.color}`} />
                </div>
                <h4 className="font-semibold text-card-foreground">{action.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{action.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
