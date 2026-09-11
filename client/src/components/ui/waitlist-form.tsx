import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useTranslation } from "react-i18next";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const waitlistFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  phone: z.string().min(7, {
    message: "Phone number must be at least 7 digits.",
  }),
  language: z.enum(["en", "bn"], {
    required_error: "Please select a preferred language.",
  }),
});

type WaitlistFormValues = z.infer<typeof waitlistFormSchema>;

export function WaitlistForm() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  
  const form = useForm<WaitlistFormValues>({
    resolver: zodResolver(waitlistFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      language: "en",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (values: WaitlistFormValues) => {
      const res = await apiRequest("POST", "/api/waitlist", values);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to join waitlist");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: t("waitlist.success.title"),
        description: t("waitlist.success.message"),
      });
      setSubmitted(true);
    },
    onError: (error: Error) => {
      const errorMsg = error.message;
      
      // Check if the error is about email already being registered
      if (errorMsg.includes("already registered")) {
        toast({
          title: t("waitlist.error.duplicate"),
          description: t("waitlist.error.duplicateMessage"),
          variant: "destructive",
        });
      } else {
        toast({
          title: t("waitlist.error.title"),
          description: errorMsg,
          variant: "destructive",
        });
      }
    },
  });

  function onSubmit(data: WaitlistFormValues) {
    mutate(data);
  }

  if (submitted) {
    return (
      <div className="text-center p-6 bg-primary/10 rounded-lg max-w-md mx-auto">
        <h3 className="text-xl font-semibold mb-2">{t("waitlist.thankYou")}</h3>
        <p>{t("waitlist.confirmation")}</p>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("waitlist.form.name")}</FormLabel>
              <FormControl>
                <Input placeholder={t("waitlist.form.namePlaceholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("waitlist.form.email")}</FormLabel>
              <FormControl>
                <Input placeholder={t("waitlist.form.emailPlaceholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("waitlist.form.phone")}</FormLabel>
              <FormControl>
                <Input placeholder={t("waitlist.form.phonePlaceholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="language"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>{t("waitlist.form.language")}</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex space-x-4"
                >
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="en" />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      {t("language.english")}
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="bn" />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      {t("language.bengali")}
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("waitlist.form.submitting")}
            </>
          ) : (
            t("waitlist.form.submit")
          )}
        </Button>
      </form>
    </Form>
  );
}