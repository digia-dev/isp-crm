import { PrismaClient, CustomerType, CustomerStatus } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

const prisma = new PrismaClient();

async function generateCustomerNumber() {
  const date = new Date();
  const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  
  const count = await prisma.customer.count({
    where: {
      customer_number: {
        startsWith: `CUST-${yearMonth}`,
      },
    },
  });

  const nextId = (count + 1).toString().padStart(4, '0');
  return `CUST-${yearMonth}-${nextId}`;
}

async function main() {
  const csvFilePath = path.join(__dirname, 'customers_sample.csv');
  
  if (!fs.existsSync(csvFilePath)) {
    console.error('CSV file not found at:', csvFilePath);
    process.exit(1);
  }

  const fileContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' });
  
  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
  }) as any[];

  console.log(`Found ${records.length} records to import.`);

  // Get a default user for assignment
  const defaultUser = await prisma.user.findFirst();
  if (!defaultUser) {
    console.error('No users found in database. Please run seed first.');
    process.exit(1);
  }

  let importedCount = 0;
  let skippedCount = 0;

  for (const record of records) {
    try {
      // Check if email already exists
      const existing = await prisma.customer.findUnique({
        where: { email: record.email },
      });

      if (existing) {
        console.warn(`Skipping existing customer with email: ${record.email}`);
        skippedCount++;
        continue;
      }

      const customerNumber = await generateCustomerNumber();

      await prisma.customer.create({
        data: {
          customer_number: customerNumber,
          customer_type: record.customer_type as CustomerType,
          company_name: record.company_name || null,
          individual_name: record.individual_name || null,
          email: record.email,
          phone: record.phone,
          address: record.address,
          province: record.province,
          city: record.city,
          district: record.district,
          village: record.village,
          postal_code: record.postal_code,
          status: (record.status as CustomerStatus) || CustomerStatus.PROSPECT,
          source: record.source || null,
          assigned_sales_id: defaultUser.id,
          created_by: defaultUser.id,
        },
      });

      importedCount++;
      console.log(`Imported: ${customerNumber} - ${record.company_name || record.individual_name}`);
    } catch (error) {
      console.error(`Failed to import record for ${record.email}:`, error);
      skippedCount++;
    }
  }

  console.log('\n--- Import Summary ---');
  console.log(`Total records: ${records.length}`);
  console.log(`Successfully imported: ${importedCount}`);
  console.log(`Skipped/Failed: ${skippedCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
