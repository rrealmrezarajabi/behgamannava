import type { Metadata } from "next";

import { ContactPageContent } from "@/features/contact/components/contact-page-content";

export const metadata: Metadata = {
  title: "تماس با ما | بهگامان نواگستر صبا",
  description: "راه‌های ارتباط با فنی مهندسی بهگامان نواگستر صبا",
};

export default function ContactPage() {
  return <ContactPageContent />;
}
