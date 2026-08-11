const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  // Ensure Admin role exists
  let adminRole = await prisma.role.findFirst({ where: { name: 'Admin' } });
  if (!adminRole) {
    adminRole = await prisma.role.create({
      data: { name: 'Admin' }
    });
    console.log('Created Admin role with id:', adminRole.id);
  }

  // Ensure Cashier role exists
  let cashierRole = await prisma.role.findFirst({ where: { name: 'Cashier' } });
  if (!cashierRole) {
    cashierRole = await prisma.role.create({
      data: { name: 'Cashier' }
    });
    console.log('Created Cashier role with id:', cashierRole.id);
  }

  // Ensure Admin User exists
  const email = 'admin@example.com';
  const hashedPassword = await bcrypt.hash('admin123', 12);

  const existingAdmin = await prisma.user.findFirst({ where: { email } });

  if (existingAdmin) {
    await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        password: hashedPassword,
        roleId: adminRole.id,
        status: true,
        deletedAt: null
      }
    });
    console.log('Admin user updated with email:', email, 'and password: admin123');
  } else {
    await prisma.user.create({
      data: {
        firstName: 'System',
        lastName: 'Admin',
        email: email,
        password: hashedPassword,
        roleId: adminRole.id,
        status: true
      }
    });
    console.log('Admin user created with email:', email, 'and password: admin123');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
