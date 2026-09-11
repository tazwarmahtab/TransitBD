import { cn } from "@/lib/utils";
import { Bus, Train, MapPin, Navigation2 } from "lucide-react";
import { useTranslation } from "react-i18next";

interface MapLegendProps {
  className?: string;
}

export function MapLegend({ className }: MapLegendProps) {
  const { t } = useTranslation();

  return (
    <div className={cn("bg-background/90 rounded-lg p-4 shadow-lg backdrop-blur-sm", className)}>
      <h3 className="text-sm font-medium mb-3">{t("map.legend")}</h3>
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <Bus className="h-4 w-4 text-[#009688]" />
          <span>{t("map.bus")}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Train className="h-4 w-4 text-[#673ab7]" />
          <span>{t("map.train")}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <MapPin className="h-4 w-4 text-[#d32f2f]" />
          <span>{t("map.selected_location")}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Navigation2 className="h-4 w-4 text-[#1e88e5]" />
          <span>{t("map.your_location")}</span>
        </div>
      </div>
    </div>
  );
}