const prisma = require('./config/prisma');

async function fixCustomerBalances() {
  console.log('Fixing customer balances...');
  const customers = await prisma.customer.findMany({});
  
  for (const c of customers) {
    const cred = Number(c.creditBalance || 0);
    const out = Number(c.outstandingBalance || 0);
    
    if (cred > 0) {
      const newOut = out + cred;
      await prisma.customer.update({
        where: { id: c.id },
        data: {
          outstandingBalance: newOut,
          creditBalance: 0
        }
      });
      console.log(`Updated customer ${c.name}: merged creditBalance $${cred} into outstandingBalance -> $${newOut}`);
    }
  }
  console.log('Finished updating customer balances.');
  await prisma.$disconnect();
}

fixCustomerBalances().catch(err => {
  console.error(err);
  process.exit(1);
});
