const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Admin Role & User...');

  // 1. Create Permission
  const allPerm = await prisma.permission.upsert({
    where: { name: 'ALL' },
    update: {},
    create: { name: 'ALL' }
  });

  const salePerm = await prisma.permission.upsert({
    where: { name: 'CREATE_SALE' },
    update: {},
    create: { name: 'CREATE_SALE' }
  });

  // 2. Create Admin Role
  const adminRole = await prisma.role.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: 'Administrator',
      permissions: { connect: [{ id: allPerm.id }] }
    }
  });

  // 3. Create Cashier Role (for future use)
  await prisma.role.upsert({
    where: { id: 2 },
    update: {},
    create: {
      id: 2,
      name: 'Cashier',
      permissions: { connect: [{ id: salePerm.id }] }
    }
  });

  // 3. Create initial Admin User
  const hashedPassword = await bcrypt.hash('admin123', 12);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@carwodiiriye.com' },
    update: { password: hashedPassword },
    create: {
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@carwodiiriye.com',
      password: hashedPassword,
      phone: '0000000000',
      roleId: adminRole.id
    }
  });

  console.log('Successfully created Admin User!');
  console.log('Email:', adminUser.email);
  console.log('Password:', 'admin123');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
