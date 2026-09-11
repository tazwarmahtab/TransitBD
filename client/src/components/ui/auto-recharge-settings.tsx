import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Button } from "./button";
import { Switch } from "./switch";
import { Label } from "./label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Input } from "./input";
import { Loader2, RefreshCcw } from "lucide-react";
import { AutoRechargeSettings as AutoRechargeSettingsType } from "@shared/schema";

interface AutoRechargeSettingsProps {
  transitCardId: number;
}

export function AutoRechargeSettings({ transitCardId }: AutoRechargeSettingsProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [threshold, setThreshold] = useState<number>(50);
  const [amount, setAmount] = useState<number>(100);
  const [enabled, setEnabled] = useState<boolean>(false);

  const {
    data: settings,
    isLoading,
    error
  } = useQuery<AutoRechargeSettingsType | null>({
    queryKey: ["/api/auto-recharge-settings", transitCardId],
    onSuccess: (data) => {
      if (data) {
        setThreshold(parseFloat(data.threshold.toString()));
        setAmount(parseFloat(data.amount.toString()));
        setEnabled(data.enabled);
      }
    }
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: { threshold: number; amount: number; enabled: boolean }) => {
      const res = await apiRequest("POST", "/api/auto-recharge-settings", {
        transitCardId,
        ...data
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auto-recharge-settings", transitCardId] });
      toast({
        title: t("auto_recharge.settings_updated"),
        description: t("auto_recharge.settings_updated_description"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("auto_recharge.update_failed"),
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleToggleAutoRecharge = () => {
    const newEnabledState = !enabled;
    setEnabled(newEnabledState);
    
    updateSettingsMutation.mutate({
      threshold,
      amount,
      enabled: newEnabledState
    });
  };

  const handleSaveSettings = () => {
    updateSettingsMutation.mutate({
      threshold,
      amount,
      enabled
    });
  };

  if (isLoading) {
    return (
      <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Auto Recharge</CardTitle>
          <CardDescription className="text-xs">
            Automatic top-up
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Auto Recharge</CardTitle>
          <CardDescription className="text-xs">
            Error loading settings
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center py-4 gap-2">
          <p className="text-destructive text-center text-xs mb-2">{(error as Error).message}</p>
          <Button 
            variant="outline" 
            size="sm"
            className="rounded-full px-3 h-8 text-xs"
            onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/auto-recharge-settings", transitCardId] })}
          >
            <RefreshCcw className="h-3 w-3 mr-1.5" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-base">Auto Recharge</CardTitle>
            <CardDescription className="text-xs">
              Automatic top-up
            </CardDescription>
          </div>
          <div className="flex items-center space-x-1.5">
            <Switch 
              id="auto-recharge" 
              checked={enabled} 
              onCheckedChange={handleToggleAutoRecharge}
            />
            <Label htmlFor="auto-recharge" className="text-xs">
              {enabled ? "On" : "Off"}
            </Label>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3">
        <div className="space-y-3">
          <div className="grid gap-1.5">
            <Label htmlFor="threshold" className="text-xs">Threshold</Label>
            <div className="flex gap-2">
              <Input
                id="threshold"
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                min={10}
                max={1000}
                disabled={!enabled}
                className="text-sm h-8"
              />
              <p className="py-1 px-2 bg-muted text-muted-foreground rounded-md text-xs flex items-center">
                BDT
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Auto-recharge when balance falls below
            </p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="amount" className="text-xs">Amount</Label>
            <div className="flex gap-2">
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={50}
                max={5000}
                disabled={!enabled}
                className="text-sm h-8"
              />
              <p className="py-1 px-2 bg-muted text-muted-foreground rounded-md text-xs flex items-center">
                BDT
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Amount to auto-recharge
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              onClick={handleSaveSettings}
              disabled={!enabled || updateSettingsMutation.isPending}
              size="sm"
              className="rounded-full px-3 h-8 text-xs"
            >
              {updateSettingsMutation.isPending && (
                <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
              )}
              Save
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}