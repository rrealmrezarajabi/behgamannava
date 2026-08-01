import type { Metadata } from "next";

import { ContactPageContent } from "@/features/contact/components/contact-page-content";

export const metadata: Metadata = {
  title: "تماس با ما | بهگامان نواگستر صبا",
  description:
    "اطلاعات تماس، شماره تلفن و نشانی بهگامان نواگستر صبا در اسدآباد برای دریافت مشاوره خدمات شبکه و تجهیزات اداری.",
};

export default function ContactPage() {
  return <ContactPageContent />;
}
