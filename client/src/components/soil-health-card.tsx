import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tag, Lightbulb } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { SoilHealthData } from "@shared/schema";

interface SoilHealthCardProps {
  userId?: string;
}

export default function SoilHealthCard({ userId }: SoilHealthCardProps) {
  const { t } = useLanguage();

  const { data: soilData, isLoading, error } = useQuery({
    queryKey: ['/api/soil-health', userId || 'demo-user'],
    enabled: !!userId,
  }) as { data: SoilHealthData | undefined, isLoading: boolean, error: any };

  if (isLoading) {
    return (
      <section className="p-4">
        <Card className="overflow-hidden">
          <div className="bg-secondary text-secondary-foreground p-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32 mt-2" />
          </div>
          <div className="p-4">
            <div className="grid grid-cols-3 gap-4 mb-4">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        </Card>
      </section>
    );
  }

  if (error || !soilData) {
    return (
      <section className="p-4">
        <Card className="p-6 bg-destructive/10 border-destructive/20">
          <p className="text-destructive text-center">{t('error_occurred')}</p>
        </Card>
      </section>
    );
  }

  const lastUpdated = soilData.lastUpdated 
    ? new Date(soilData.lastUpdated).toLocaleDateString()
    : 'Unknown';

  return (
    <section className="p-4">
      <Card className="shadow-lg border border-border overflow-hidden">
        <div className="bg-secondary text-secondary-foreground p-4">
          <div className="flex items-center space-x-3">
            <Tag className="w-6 h-6" />
            <div>
              <h3 className="text-lg font-semibold" data-testid="soil-card-title">
                {t('soil_card')}
              </h3>
              <p className="text-sm opacity-90" data-testid="soil-last-updated">
                {t('last_updated')}: {lastUpdated}
              </p>
            </div>
          </div>
        </div>
        
        <div className="p-4">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <p className="text-2xl font-bold text-primary" data-testid="ph-level">
                {soilData.phLevel || 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground">pH Level</p>
            </div>
            
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <p className="text-2xl font-bold text-accent" data-testid="organic-carbon">
                {soilData.organicCarbon || 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground">Organic Carbon</p>
            </div>
            
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <p className="text-2xl font-bold text-secondary" data-testid="nitrogen">
                {soilData.nitrogen || 'N/A'}
              </p>
              <p className="text-xs text-muted-foreground">Nitrogen</p>
            </div>
          </div>
          
          {soilData.recommendations && (
            <div className="bg-accent/10 p-3 rounded-lg">
              <div className="flex items-start space-x-2">
                <Lightbulb className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                <p className="text-sm text-accent-foreground" data-testid="soil-recommendations">
                  {soilData.recommendations}
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}
