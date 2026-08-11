const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  try {
    const count = await prisma.user.count();
    console.log('USER COUNT:', count);
    const users = await prisma.user.findMany({ select: { id: true, email: true, firstName: true } });
    console.log('USERS:', JSON.stringify(users));
  } catch (e) {
    console.error('DB ERROR:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

check();
