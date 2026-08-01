import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD are required for seed");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: {
      username: username,
    },
    update: { passwordHash },
    create: {
      username,
      passwordHash,
    },
  });

  console.log("Admin user seeded");

  const categories = [
    { name: "پرینتر", slug: "printer" },
    { name: "مانیتور", slug: "monitor" },
    { name: "لپ‌تاپ", slug: "laptop" },
    { name: "دستگاه کپی", slug: "copier" },
    { name: "کامپیوتر", slug: "computer" },
  ];

  const categoryMap = new Map<string, string>();

  for (const category of categories) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    categoryMap.set(category.name, created.id);
  }

  console.log("Categories seeded");

  const products = [
    {
      title: "پرینتر HP LaserJet 1102",
      slug: "hp-laserjet-1102",
      price: 5500000,
      categoryName: "پرینتر",
      description: "",
      imageKey: "",
    },
    {
      title: "مانیتور LG 22 اینچ",
      slug: "lg-monitor-22-inch",
      price: 3800000,
      categoryName: "مانیتور",
      description: "",
      imageKey: "",
    },
    {
      title: "لپ‌تاپ Dell Latitude E7470",
      slug: "dell-latitude-e7470",
      price: 25000000,
      categoryName: "لپ‌تاپ",
      description: "",
      imageKey: "",
    },
    {
      title: "دستگاه کپی Canon IR2520",
      slug: "canon-ir2520",
      price: 18500000,
      categoryName: "دستگاه کپی",
      description: "",
      imageKey: "",
    },
    {
      title: "کامپیوتر HP ProDesk 600",
      slug: "hp-prodesk-600",
      price: 16500000,
      categoryName: "کامپیوتر",
      description: "",
      imageKey: "",
    },
  ];

  for (const product of products) {
    const categoryId = categoryMap.get(product.categoryName);
    if (!categoryId) {
      throw new Error(`Category not found: ${product.categoryName}`);
    }

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        title: product.title,
        slug: product.slug,
        description: product.description,
        price: product.price,
        imageKey: product.imageKey,
        categoryId,
      },
    });
  }

  console.log("Products seeded");


  const services = [
    {
      title: "راه‌اندازی شبکه‌های کامپیوتری",
      slug: "computer-network-setup",
      description:
        "طراحی، کابل‌کشی و راه‌اندازی شبکه‌های کابلی و بی‌سیم برای شرکت‌ها و سازمان‌ها",
      imageKey: "",
    },
    {
      title: "تعمیرات تخصصی لپ‌تاپ، پرینتر و کامپیوتر",
      slug: "laptop-printer-computer-repair",
      description:
        "عیب‌یابی و تعمیر انواع لپ‌تاپ، چاپگر، کامپیوتر و تجهیزات جانبی با استفاده از قطعات اصلی",
      imageKey: "",
    },
    {
      title: "راه‌اندازی انواع سانترال کم‌ظرفیت و پرظرفیت",
      slug: "pbx-setup",
      description:
        "نصب، برنامه‌ریزی و نگهداری سانترال‌های اداری و سازمانی مطابق با نیاز مشتری",
      imageKey: "",
    },
    {
      title: "فروش و نصب ساعت‌های حضور و غیاب",
      slug: "attendance-clock-sale-install",
      description:
        "ارائه، نصب و پشتیبانی انواع دستگاه حضور و غیاب اثر انگشتی و کارتی",
      imageKey: "",
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: {
        title: service.title,
        slug: service.slug,
        description: service.description,
        imageKey: service.imageKey,
      },
    });
  }

  console.log("Services seeded");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
