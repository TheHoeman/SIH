import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useSpeechRecognition, useSpeechSynthesis } from "@/hooks/use-speech";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VoiceAssistantProps {
  userId?: string;
}

export default function VoiceAssistant({ userId }: VoiceAssistantProps) {
  const { t } = useLanguage();
  const { language } = useLanguage();
  const { toast } = useToast();
  const [response, setResponse] = useState<string>("");
  const [showResponse, setShowResponse] = useState(false);

  const { isListening, isSupported: micSupported, startListening, stopListening } = useSpeechRecognition();
  const { isSpeaking, speak, stop: stopSpeaking } = useSpeechSynthesis();

  const voiceQueryMutation = useMutation({
    mutationFn: async (query: string) => {
      const res = await apiRequest('POST', '/api/voice-query', {
        userId: userId || 'demo-user',
        query,
        language,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      const responseText = data.advice?.content || data.advisory?.content || "Response received";
      setResponse(responseText);
      setShowResponse(true);
      
      // Auto-speak response
      setTimeout(() => {
        speak(responseText);
      }, 500);
    },
    onError: (error) => {
      console.error('Voice query error:', error);
      toast({
        title: t('error_occurred'),
        description: error.message || 'Voice query failed',
        variant: "destructive",
      });
    },
  });

  const handleVoiceInput = () => {
    if (!micSupported) {
      toast({
        title: t('error_occurred'),
        description: t('mic_not_supported'),
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    startListening(
      (result) => {
        console.log('Voice input received:', result.transcript);
        voiceQueryMutation.mutate(result.transcript);
      },
      (error) => {
        console.error('Speech recognition error:', error);
        toast({
          title: t('error_occurred'),
          description: error || 'Speech recognition failed',
          variant: "destructive",
        });
      }
    );
  };

  const handleSpeakResponse = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else if (response) {
      speak(response);
    }
  };

  return (
    <section className="p-4 bg-gradient-to-r from-primary/10 to-accent/10">
      <Card className="p-6 shadow-lg">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent rounded-full mb-4">
            <Mic className="w-8 h-8 text-accent-foreground" />
          </div>
          
          <h2 className="text-xl font-semibold mb-2" data-testid="voice-title">
            {t('voice_title')}
          </h2>
          
          <p className="text-muted-foreground mb-4" data-testid="voice-subtitle">
            {t('voice_subtitle')}
          </p>
          
          <Button
            onClick={handleVoiceInput}
            disabled={voiceQueryMutation.isPending}
            className={`px-8 py-4 text-lg font-semibold shadow-lg ${
              isListening 
                ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground' 
                : 'bg-accent hover:bg-accent/90 text-accent-foreground'
            }`}
            data-testid="voice-btn"
          >
            {voiceQueryMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {t('processing')}
              </>
            ) : isListening ? (
              <>
                <MicOff className="w-5 h-5 mr-2" />
                {t('listening')}
              </>
            ) : (
              <>
                <Mic className="w-5 h-5 mr-2" />
                {t('start_speaking')}
              </>
            )}
          </Button>
        </div>

        {showResponse && response && (
          <div className="mt-6 p-4 bg-muted rounded-lg" data-testid="voice-response">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <div className="w-4 h-4 bg-primary rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-card-foreground">{response}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSpeakResponse}
                  className="text-accent hover:text-accent/80 mt-2 p-0 h-auto"
                  data-testid="speak-response-btn"
                >
                  <Volume2 className="w-4 h-4 mr-1" />
                  {isSpeaking ? 'Stop' : t('listen')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}
