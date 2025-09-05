import { useLanguage, type LanguageCode } from "@/hooks/use-language";
import { Card } from "@/components/ui/card";

interface LanguageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LanguageSelector({ isOpen, onClose }: LanguageSelectorProps) {
  const { setLanguage } = useLanguage();

  const languages = [
    { code: 'pa' as LanguageCode, name: 'ਪੰਜਾਬੀ', nativeName: 'ਪੰਜਾਬੀ' },
    { code: 'gu' as LanguageCode, name: 'ગુજરાતી', nativeName: 'ગુજરાતી' },
    { code: 'hi' as LanguageCode, name: 'हिंदी', nativeName: 'हिंदी' },
    { code: 'en' as LanguageCode, name: 'English', nativeName: 'English' },
  ];

  const handleLanguageSelect = (langCode: LanguageCode) => {
    setLanguage(langCode);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="language-selector-overlay">
      <Card className="p-8 max-w-sm w-full mx-4">
        <h2 className="text-2xl font-bold text-center mb-6 text-card-foreground">
          भाषा चुनें / Choose Language
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageSelect(lang.code)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground p-4 rounded-lg text-lg font-semibold transition-colors"
              data-testid={`language-btn-${lang.code}`}
            >
              {lang.nativeName}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
