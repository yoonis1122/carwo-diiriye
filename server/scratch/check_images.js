import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, imageUrl: true }
  });
  console.log(products.slice(0, 5));
}
main();
