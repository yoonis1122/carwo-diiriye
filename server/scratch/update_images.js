import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const products = await prisma.product.updateMany({
      where: {
        OR: [
          { imageUrl: null },
          { imageUrl: '' }
        ]
      },
      data: {
        imageUrl: 'https://placehold.co/400x400/e2e8f0/64748b.png?text=Product'
      }
    });
    console.log(`Updated ${products.count} products with placeholder images.`);
  } catch (error) {
    console.error('Error updating products:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
