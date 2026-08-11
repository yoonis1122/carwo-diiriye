import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const products = await prisma.product.updateMany({
      where: {
        imageUrl: {
          contains: 'placehold.co'
        }
      },
      data: {
        imageUrl: null
      }
    });
    console.log(`Removed placehold.co images from ${products.count} products.`);
  } catch (error) {
    console.error('Error updating products:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
