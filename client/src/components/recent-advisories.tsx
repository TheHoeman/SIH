import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThumbsUp, ThumbsDown, Volume2, Bug, Droplets, Sprout, CloudSun, TrendingUp } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useSpeechSynthesis } from "@/hooks/use-speech";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Advisory } from "@shared/schema";

interface RecentAdvisoriesProps {
  userId?: string;
  limit?: number;
}

export default function RecentAdvisories({ userId, limit = 5 }: RecentAdvisoriesProps) {
  const { t } = useLanguage();
  const { speak, isSpeaking } = useSpeechSynthesis();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: advisories = [], isLoading, error } = useQuery({
    queryKey: ['/api/advisories', userId || 'demo-user'],
    enabled: !!userId,
  }) as { data: Advisory[], isLoading: boolean, error: any };

  const ratingMutation = useMutation({
    mutationFn: async ({ id, rating }: { id: string; rating: number }) => {
      const res = await apiRequest('PATCH', `/api/advisories/${id}/rate`, { rating });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/advisories', userId] });
      toast({
        title: "Rating submitted",
        description: "Thank you for your feedback!",
      });
    },
    onError: (error) => {
      toast({
        title: t('error_occurred'),
        description: error.message || 'Failed to submit rating',
        variant: "destructive",
      });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('PATCH', `/api/advisories/${id}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/advisories', userId] });
    },
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'disease':
        return Bug;
      case 'irrigation':
        return Droplets;
      case 'fertilizer':
        return Sprout;
      case 'weather':
        return CloudSun;
      case 'market':
        return TrendingUp;
      default:
        return Bug;
    }
  };

  const handleRate = (advisory: Advisory, rating: number) => {
    ratingMutation.mutate({ id: advisory.id, rating });
    
    if (!advisory.isRead) {
      markAsReadMutation.mutate(advisory.id);
    }
  };

  const handleSpeak = (advisory: Advisory) => {
    speak(advisory.content);
    
    if (!advisory.isRead) {
      markAsReadMutation.mutate(advisory.id);
    }
  };

  if (isLoading) {
    return (
      <section className="p-4">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-start space-x-3">
                <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="p-4">
        <Card className="p-6 bg-destructive/10 border-destructive/20">
          <p className="text-destructive text-center">{t('error_occurred')}</p>
        </Card>
      </section>
    );
  }

  return (
    <section className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold" data-testid="recent-advice-title">
          {t('recent_advice')}
        </h3>
        <Button 
          variant="ghost" 
          size="sm"
          className="text-primary hover:text-primary/80 text-sm font-medium"
          data-testid="view-all-btn"
        >
          {t('view_all')}
        </Button>
      </div>

      {advisories.length === 0 ? (
        <Card className="p-6 text-center">
          <p className="text-muted-foreground" data-testid="no-advisories">
            {t('no_advisories')}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {advisories.slice(0, limit).map((advisory: Advisory) => {
            const TypeIcon = getTypeIcon(advisory.type);
            const timeAgo = new Date(advisory.createdAt!).toLocaleDateString();

            return (
              <Card 
                key={advisory.id} 
                className={`p-4 shadow border border-border ${!advisory.isRead ? 'bg-accent/5' : ''}`}
                data-testid={`advisory-${advisory.id}`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-10 h-10 bg-${advisory.type === 'disease' ? 'primary' : 'secondary'}/10 rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <TypeIcon className={`w-5 h-5 text-${advisory.type === 'disease' ? 'primary' : 'secondary'}`} />
                  </div>
                  
                  <div className="flex-1">
                    <h4 className="font-medium text-card-foreground" data-testid={`advisory-title-${advisory.id}`}>
                      {advisory.title}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2" data-testid={`advisory-content-${advisory.id}`}>
                      {advisory.content}
                    </p>
                    
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-muted-foreground">
                        {timeAgo}
                      </span>
                      
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRate(advisory, 5)}
                          className="text-accent hover:text-accent/80 p-1 h-auto"
                          data-testid={`like-btn-${advisory.id}`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRate(advisory, 1)}
                          className="text-muted-foreground hover:text-foreground p-1 h-auto"
                          data-testid={`dislike-btn-${advisory.id}`}
                        >
                          <ThumbsDown className="w-4 h-4" />
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSpeak(advisory)}
                          className="text-accent hover:text-accent/80 p-1 h-auto"
                          data-testid={`speak-btn-${advisory.id}`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
