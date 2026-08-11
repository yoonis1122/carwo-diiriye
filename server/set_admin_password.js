const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 12);
  
  let roles = await prisma.role.findMany();
  let role = roles[0];

  if (!role) {
    role = await prisma.role.create({ data: { name: 'Admin' } });
  }

  // Update all existing users to have active status and admin123 password
  const users = await prisma.user.findMany();
  for (const user of users) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        status: true,
        deletedAt: null
      }
    });
    console.log(`Updated user ${user.email} with password: admin123`);
  }

  // Ensure admin@example.com exists
  const existingExample = await prisma.user.findFirst({ where: { email: 'admin@example.com' } });
  if (!existingExample) {
    await prisma.user.create({
      data: {
        firstName: 'Admin',
        lastName: 'Example',
        email: 'admin@example.com',
        password: hashedPassword,
        roleId: role.id,
        status: true
      }
    });
    console.log('Created user admin@example.com with password: admin123');
  }

  console.log('--- DONE ---');
}

main()
  .catch(e => {
    console.error('ERROR:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
