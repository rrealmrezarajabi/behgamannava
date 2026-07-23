import Link from "next/link";
import { Mail, MapPin, Phone, Smartphone } from "lucide-react";

const quickLinks = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/products", label: "محصولات" },
  { href: "/contact", label: "تماس با ما" },
];

const services = [
  "راه‌اندازی و پشتیبانی شبکه",
  "سیستم‌های حفاظتی و امنیتی",
  "تعمیرات تجهیزات اداری",
  "فروش تجهیزات فناوری اطلاعات",
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--public-border)] bg-[var(--public-bg-alt)]">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.9fr_1.1fr]">
          <div>
            <Link href="/" className="inline-flex items-center">
              <span className="text-lg font-bold text-[var(--public-text-primary)]">
                بهگامان نواگستر صبا
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--public-text-secondary)]">
              ارائه خدمات تخصصی شبکه، تجهیزات اداری، سیستم‌های امنیتی و فروش
              تجهیزات فناوری اطلاعات با تمرکز بر اعتماد، کیفیت مهندسی و
              پشتیبانی پایدار.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[var(--public-text-primary)]">
              دسترسی سریع
            </h2>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-[var(--public-text-secondary)] transition-colors hover:text-[var(--brand-highlight)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[var(--public-text-primary)]">
              حوزه‌های کاری
            </h2>
            <ul className="mt-4 space-y-3">
              {services.map((service) => (
                <li
                  key={service}
                  className="flex gap-2 text-sm text-[var(--public-text-secondary)]"
                >
                  <span className="mt-2 size-1.5 rounded-full bg-[var(--brand-highlight)]" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[var(--public-text-primary)]">
              اطلاعات تماس
            </h2>
            <div className="mt-4 space-y-4 text-sm">
              <a
                href="tel:09183145045"
                className="flex items-start gap-3 text-[var(--public-text-secondary)] transition-colors hover:text-[var(--brand-highlight)]"
              >
                <Smartphone className="mt-0.5 size-5 text-[var(--brand-highlight)]" />
                <span>
                  <span className="block text-xs text-[var(--public-text-muted)]">
                    موبایل
                  </span>
                  <span className="font-semibold text-[var(--public-text-primary)]">
                    ۰۹۱۸۳۱۴۵۰۴۵
                  </span>
                </span>
              </a>
              <a
                href="tel:08133125539"
                className="flex items-start gap-3 text-[var(--public-text-secondary)] transition-colors hover:text-[var(--brand-highlight)]"
              >
                <Phone className="mt-0.5 size-5 text-[var(--brand-highlight)]" />
                <span>
                  <span className="block text-xs text-[var(--public-text-muted)]">
                    تلفن ثابت
                  </span>
                  <span className="font-semibold text-[var(--public-text-primary)]">
                    ۰۸۱-۳۳۱۲۵۵۳۹
                  </span>
                </span>
              </a>
              <a
                href="mailto:info@behgamannava.ir"
                className="flex items-start gap-3 text-[var(--public-text-secondary)] transition-colors hover:text-[var(--brand-highlight)]"
              >
                <Mail className="mt-0.5 size-5 text-[var(--brand-highlight)]" />
                info@behgamannava.ir
              </a>
              <div className="flex items-start gap-3 text-[var(--public-text-secondary)]">
                <MapPin className="mt-0.5 size-5 text-[var(--brand-highlight)]" />
                <p className="leading-7">
                  همدان، اسدآباد، میدان دانشگاه، روبه‌روی اداره امور دارایی
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--public-border)] pt-6 text-sm text-[var(--public-text-muted)] md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} بهگامان نواگستر صبا. تمامی حقوق محفوظ است.</p>
          <p>طراحی و توسعه سایت توسط Mohamad Reza Rajabi</p>
        </div>
      </div>
    </footer>
  );
}
