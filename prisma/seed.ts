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
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
