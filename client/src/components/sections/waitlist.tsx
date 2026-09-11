import { useTranslation } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export function Waitlist() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();

  const handleJoinClick = () => {
    setLocation("/join-waitlist");
  };

  return (
    <section id="waitlist" className="py-24">
      <div className="container mx-auto px-4 max-w-3xl text-center">
        <h2 className="text-3xl font-bold mb-4">
          {t('waitlist.title')}
        </h2>
        <p className="text-xl text-muted-foreground mb-8">
          {t('waitlist.subtitle')}
        </p>
        <div className="flex justify-center">
          <Button 
            onClick={handleJoinClick} 
            size="lg"
            className="px-8 py-6 text-lg"
          >
            {t('waitlist.submit')}
          </Button>
        </div>
      </div>
    </section>
  );
}