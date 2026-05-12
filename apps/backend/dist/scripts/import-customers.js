"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const sync_1 = require("csv-parse/sync");
const prisma = new client_1.PrismaClient();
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
    const records = (0, sync_1.parse)(fileContent, {
        columns: true,
        skip_empty_lines: true,
    });
    console.log(`Found ${records.length} records to import.`);
    const defaultUser = await prisma.user.findFirst();
    if (!defaultUser) {
        console.error('No users found in database. Please run seed first.');
        process.exit(1);
    }
    let importedCount = 0;
    let skippedCount = 0;
    for (const record of records) {
        try {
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
                    customer_type: record.customer_type,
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
                    status: record.status || client_1.CustomerStatus.PROSPECT,
                    source: record.source || null,
                    assigned_sales_id: defaultUser.id,
                    created_by: defaultUser.id,
                },
            });
            importedCount++;
            console.log(`Imported: ${customerNumber} - ${record.company_name || record.individual_name}`);
        }
        catch (error) {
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
//# sourceMappingURL=import-customers.js.map