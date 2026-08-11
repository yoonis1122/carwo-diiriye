const { PrismaClient } = require('@prisma/client'); 
const prisma = new PrismaClient(); 
async function main() { 
  await prisma.product.updateMany({ data: { minimumStock: 10 } }); 
  console.log('Updated existing products'); 
} 
main().catch(console.error).finally(() => prisma.$disconnect());
