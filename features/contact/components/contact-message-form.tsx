"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactMessageAction } from "@/features/contact/actions/contact.action";
import {
  contactMessageFieldNames,
  createContactMessageSchema,
  type CreateContactMessageInput,
} from "@/features/contact/schemas/contact.schema";

export function ContactMessageForm() {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateContactMessageInput>({
    resolver: zodResolver(createContactMessageSchema),
    defaultValues: {
      name: "",
      phone: "",
      message: "",
    },
  });

  async function onSubmit(values: CreateContactMessageInput) {
    setServerError(null);

    const result = await submitContactMessageAction(values);

    if (!result.success) {
      if (result.fieldErrors) {
        for (const field of contactMessageFieldNames) {
          const message = result.fieldErrors[field]?.[0];

          if (message) {
            setError(field, {
              type: "server",
              message,
            });
          }
        }

        return;
      }

      setServerError(result.message);
      return;
    }

    reset();
    toast.success("پیام شما با موفقیت ثبت شد", {
      description: "به‌زودی با شما تماس می‌گیریم.",
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="text-sm font-medium text-(--public-text-secondary)"
          >
            نام و نام خانوادگی
          </label>
          <Input
            id="contact-name"
            placeholder="نام شما"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={
              errors.name ? "contact-name-error" : undefined
            }
            disabled={isSubmitting}
            className="border-(--public-border) bg-(--public-bg-alt) text-(--public-text-primary) placeholder:text-(--public-text-muted) focus-visible:border-(--brand-highlight) focus-visible:ring-(--brand-focus-ring)"
            {...register("name")}
          />
          {errors.name?.message && (
            <p
              id="contact-name-error"
              role="alert"
              className="text-sm text-red-400"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-phone"
            className="text-sm font-medium text-(--public-text-secondary)"
          >
            شماره موبایل
          </label>
          <Input
            id="contact-phone"
            dir="ltr"
            inputMode="tel"
            placeholder="09183145045"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={
              errors.phone ? "contact-phone-error" : undefined
            }
            disabled={isSubmitting}
            className="border-(--public-border) bg-(--public-bg-alt) text-left text-(--public-text-primary) placeholder:text-(--public-text-muted) focus-visible:border-(--brand-highlight) focus-visible:ring-(--brand-focus-ring)"
            {...register("phone")}
          />
          {errors.phone?.message && (
            <p
              id="contact-phone-error"
              role="alert"
              className="text-sm text-red-400"
            >
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="text-sm font-medium text-(--public-text-secondary)"
        >
          متن پیام
        </label>
        <Textarea
          id="contact-message"
          placeholder="موضوع درخواست یا توضیح کوتاه مشکل را بنویسید"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          disabled={isSubmitting}
          className="min-h-36 resize-none border-(--public-border) bg-(--public-bg-alt) text-(--public-text-primary) placeholder:text-(--public-text-muted) focus-visible:border-(--brand-highlight) focus-visible:ring-(--brand-focus-ring)"
          {...register("message")}
        />
        {errors.message?.message && (
          <p
            id="contact-message-error"
            role="alert"
            className="text-sm text-red-400"
          >
            {errors.message.message}
          </p>
        )}
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-red-400">
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-12 w-full rounded-xl bg-(--brand-primary) text-white shadow-[0_16px_48px_rgba(37,99,235,0.22)] hover:bg-(--brand-primary-hover) focus-visible:ring-(--brand-focus-ring)"
      >
        {isSubmitting ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="size-4" aria-hidden="true" />
        )}
        {isSubmitting ? "در حال ارسال..." : "ارسال پیام"}
      </Button>
    </form>
  );
}
