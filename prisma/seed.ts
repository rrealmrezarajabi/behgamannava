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
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD!, 12);

  await prisma.user.upsert({
    where: {
      username: "Admin@behgaman",
    },
    update: {},
    create: {
      username: "Admin@behgaman",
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
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
