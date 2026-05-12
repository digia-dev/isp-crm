import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const roles = [
    {
      name: 'SUPER_ADMIN',
      description: 'Super Administrator with full access',
      permissions: ['*'],
    },
    {
      name: 'ADMIN',
      description: 'Administrator for operational management',
      permissions: [
        'DASHBOARD:READ', 'DASHBOARD:UPDATE', 'DASHBOARD:CREATE', 'DASHBOARD:DELETE',
        'CRM:READ', 'CRM:UPDATE', 'CRM:CREATE', 'CRM:DELETE',
        'USER:READ', 'USER:UPDATE', 'USER:CREATE', 'USER:DELETE',
        'ROLE:READ', 'ROLE:UPDATE', 'ROLE:CREATE', 'ROLE:DELETE',
      ],
    },
    {
      name: 'SALES',
      description: 'Sales Executive',
      permissions: [
        'DASHBOARD:READ',
        'CRM:READ', 'CRM:UPDATE', 'CRM:CREATE',
        'PIPELINE:READ', 'PIPELINE:UPDATE', 'PIPELINE:CREATE',
      ],
    },
    {
      name: 'VIEWER',
      description: 'Read-only access',
      permissions: [
        'DASHBOARD:READ',
        'CRM:READ',
        'PIPELINE:READ',
      ],
    },
  ];

  console.log('Seeding roles...');
  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {
        description: role.description,
        permissions: role.permissions,
      },
      create: {
        name: role.name,
        description: role.description,
        permissions: role.permissions,
      },
    });
  }

  // Create Super Admin user if not exists
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  if (superAdminRole) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await prisma.user.upsert({
      where: { email: 'admin@crm.com' },
      update: {},
      create: {
        email: 'admin@crm.com',
        password: hashedPassword,
        full_name: 'Super Admin',
        role_id: superAdminRole.id,
      },
    });
  }

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
