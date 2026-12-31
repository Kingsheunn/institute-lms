import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: process.env.SEED_ADMIN_EMAIL || "admin@example.com" },
  });
  console.log("Role:", user?.role);
  console.log("IsApproved:", user?.isApproved);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
