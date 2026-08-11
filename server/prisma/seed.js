const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Company Settings
  await prisma.setting.upsert({
    where: { id: 1 },
    update: { companyName: 'CARWO DIIRIYE COMPANY' },
    create: {
      id: 1,
      companyName: 'CARWO DIIRIYE COMPANY',
      currency: 'USD',
      currencySymbol: '$'
    }
  });

  // 2. Create Warehouse
  const warehouse = await prisma.warehouse.upsert({
    where: { name: 'Main Store' },
    update: {},
    create: { name: 'Main Store', location: 'Headquarters' }
  });

  // 3. Create Units
  const units = ['Piece', 'Qol', 'Set'];
  const unitMap = {};
  for (const name of units) {
    const unit = await prisma.unit.upsert({
      where: { name },
      update: {},
      create: { name, shortName: name.toLowerCase().substring(0, 3) }
    });
    unitMap[name] = unit.id;
  }

  // 4. Create Categories
  const categories = ['Furniture', 'Bedding', 'Decor', 'Kitchenware', 'Carpets', 'Miscellaneous'];
  const categoryMap = {};
  for (const name of categories) {
    const cat = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name }
    });
    categoryMap[name] = cat.id;
  }

  // 4b. Create Expense Categories
  const expenseCategories = [
    { name: 'Mushaar', description: 'Salary payments' },
    { name: 'Koronto', description: 'Electricity bills' },
    { name: 'Biyo', description: 'Water bills' },
    { name: 'Kiro', description: 'Rent payments' },
    { name: 'Internet', description: 'Internet bills' },
    { name: 'Qalabka Xafiiska', description: 'Office supplies' },
    { name: 'Cunto', description: 'Food and meals' },
    { name: 'Nadiifin', description: 'Cleaning services' },
    { name: 'Daabulid', description: 'Transport and logistics' },
    { name: 'Kharash Kale', description: 'Other expenses' }
  ];
  
  for (const ec of expenseCategories) {
    await prisma.expenseCategory.upsert({
      where: { name: ec.name },
      update: {},
      create: { name: ec.name, description: ec.description }
    });
  }

  // 5. Products to Seed
  const products = [
    { name: 'Barkin Adag (Hard Pillow)', qty: 16, price: 2.0, unit: 'Piece', cat: 'Bedding' },
    { name: 'Barkin bavalao', qty: 8, price: 2.4, unit: 'Piece', cat: 'Bedding' },
    { name: 'Fadhi dabasbay (Sofa)', qty: 1, price: 421.0, unit: 'Qol', cat: 'Furniture' },
    { name: 'Fadhi Alavle', qty: 5, price: 300.0, unit: 'Qol', cat: 'Furniture' },
    { name: 'Fadhi Afarle naqshadleh', qty: 3, price: 352.0, unit: 'Qol', cat: 'Furniture' },
    { name: 'Joodari 1 nafar (Mattress)', qty: 2, price: 52.0, unit: 'Piece', cat: 'Bedding' },
    { name: 'Ubaxyo koobadiine (Flowers)', qty: 15, price: 3.8, unit: 'Piece', cat: 'Decor' },
    { name: 'Kabo saar Afar dabalih (Shoe rack)', qty: 4, price: 12.0, unit: 'Piece', cat: 'Furniture' },
    { name: 'Kabo saar sees yare', qty: 4, price: 10.0, unit: 'Piece', cat: 'Furniture' },
    { name: 'Qori bur ti', qty: 107, price: 3.8, unit: 'Piece', cat: 'Miscellaneous' },
    { name: 'Roog 3 pieces (Carpet)', qty: 1, price: 60.0, unit: 'Piece', cat: 'Carpets' },
    { name: 'Turaarad waweyn', qty: 2, price: 38.0, unit: 'Piece', cat: 'Miscellaneous' },
    { name: 'Turatad yar', qty: 2, price: 17.0, unit: 'Piece', cat: 'Miscellaneous' },
    { name: 'Roog xariir (Silk Carpet)', qty: 5, price: 15.0, unit: 'Piece', cat: 'Carpets' },
    { name: 'Roog xariir yar', qty: 2, price: 3.0, unit: 'Piece', cat: 'Carpets' },
    { name: 'Candy holder', qty: 5, price: 30.0, unit: 'Piece', cat: 'Kitchenware' },
    { name: 'Cagasaar', qty: 5, price: 3.0, unit: 'Piece', cat: 'Miscellaneous' },
    { name: 'Miis fadhi dibada (Outdoor Table)', qty: 4, price: 37.0, unit: 'Piece', cat: 'Furniture' },
    { name: 'Miis fadhi dalkaa', qty: 4, price: 10.0, unit: 'Piece', cat: 'Furniture' },
    { name: 'Busle ciyaal yar', qty: 16, price: 2.0, unit: 'Piece', cat: 'Bedding' },
    { name: 'Sali salad', qty: 4, price: 3.5, unit: 'Piece', cat: 'Kitchenware' },
    { name: 'Gal joodari 1 nafar (Mattress cover)', qty: 4, price: 2.0, unit: 'Piece', cat: 'Bedding' },
    { name: 'Dhexqale sonkor (Sugar bowl)', qty: 5, price: 2.1, unit: 'Piece', cat: 'Kitchenware' },
    { name: 'Shukuman', qty: 3, price: 1.5, unit: 'Piece', cat: 'Kitchenware' },
    { name: 'Daah turki (Turkish Curtain)', qty: 1, price: 63.8, unit: 'Piece', cat: 'Decor' },
    { name: 'Daah turki bulug (Blue Curtain)', qty: 1, price: 48.5, unit: 'Set', cat: 'Decor' },
    { name: 'Garaafe darmus (Thermos flask)', qty: 22, price: 12.0, unit: 'Piece', cat: 'Kitchenware' },
    { name: 'Kirli 16 (Kettle)', qty: 10, price: 4.5, unit: 'Piece', cat: 'Kitchenware' },
    { name: 'Kirli 18', qty: 3, price: 5.5, unit: 'Piece', cat: 'Kitchenware' },
    { name: 'Bakieeri 1001 (Glasses)', qty: 1, price: 47.25, unit: 'Set', cat: 'Kitchenware' },
    { name: 'Makiinad hilib koronto (Meat grinder)', qty: 2, price: 21.0, unit: 'Piece', cat: 'Kitchenware' }
  ];

  for (const [index, p] of products.entries()) {
    const sku = "PRD-" + index.toString().padStart(4, "0");
    await prisma.product.upsert({
      where: { sku },
      update: {
        currentStock: p.qty,
        sellingPrice: p.price,
        purchasePrice: p.price * 0.7 // Mock purchase price
      },
      create: {
        name: p.name,
        sku: sku,
        categoryId: categoryMap[p.cat],
        unitId: unitMap[p.unit],
        warehouseId: warehouse.id,
        currentStock: p.qty,
        sellingPrice: p.price,
        purchasePrice: p.price * 0.7
      }
    });
  }

  console.log('Seeding finished.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
