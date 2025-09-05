import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { X, Camera, Loader2 } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
}

export default function CameraModal({ isOpen, onClose, userId }: CameraModalProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [capturedImage, setCapturedImage] = useState<string>("");
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cropScanMutation = useMutation({
    mutationFn: async (imageBlob: Blob) => {
      const formData = new FormData();
      formData.append('image', imageBlob, 'crop-scan.jpg');
      formData.append('userId', userId || 'demo-user');
      formData.append('language', language);

      const res = await fetch('/api/crop-scan', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Scan failed: ${res.statusText}`);
      }

      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/advisories', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/crop-scans', userId] });
      
      toast({
        title: "Scan Complete",
        description: data.analysis.diseaseDetected || "Analysis completed",
      });
      
      handleClose();
    },
    onError: (error) => {
      console.error('Crop scan error:', error);
      toast({
        title: t('error_occurred'),
        description: error.message || 'Scan failed',
        variant: "destructive",
      });
    },
  });

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (error) {
      console.error('Camera error:', error);
      toast({
        title: t('error_occurred'),
        description: t('camera_not_supported'),
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsCapturing(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        if (blob) {
          const imageUrl = URL.createObjectURL(blob);
          setCapturedImage(imageUrl);
          cropScanMutation.mutate(blob);
        }
        setIsCapturing(false);
      }, 'image/jpeg', 0.9);
    } else {
      setIsCapturing(false);
    }
  };

  const handleClose = () => {
    stopCamera();
    setCapturedImage("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50" data-testid="camera-modal">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 text-white">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="text-white hover:bg-white/20"
            data-testid="close-camera-btn"
          >
            <X className="w-6 h-6" />
          </Button>
          
          <h3 className="text-lg font-semibold" data-testid="camera-title">
            {t('scan_your_crop')}
          </h3>
          
          <div className="w-10"></div>
        </div>

        <div className="flex-1 relative overflow-hidden">
          {capturedImage ? (
            <div className="flex items-center justify-center h-full">
              <img 
                src={capturedImage} 
                alt="Captured crop" 
                className="max-w-full max-h-full object-contain"
                data-testid="captured-image"
              />
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                onLoadedMetadata={startCamera}
                data-testid="camera-video"
              />
              
              <div className="absolute inset-4 border-2 border-white/50 rounded-lg pointer-events-none">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-center">
                  <Camera className="w-16 h-16 mb-4 opacity-50 mx-auto" />
                  <p data-testid="camera-instruction">{t('camera_instruction')}</p>
                </div>
              </div>
            </>
          )}
          
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="p-6 text-center">
          {!capturedImage && (
            <Button
              onClick={capturePhoto}
              disabled={isCapturing || cropScanMutation.isPending}
              className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-4 text-lg font-semibold rounded-full"
              data-testid="capture-btn"
            >
              {isCapturing || cropScanMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {cropScanMutation.isPending ? t('processing_image') : t('capture')}
                </>
              ) : (
                <>
                  <Camera className="w-5 h-5 mr-2" />
                  {t('capture')}
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
