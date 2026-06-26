import { prisma } from './lib/prisma.js';

async function main() {
  console.log('--- FETCHING ALL ORDERS ---');
  const allOrders = await prisma.order.findMany({
    include: {
      table: true
    }
  });

  console.log(`Found ${allOrders.length} total orders.`);
  for (const order of allOrders) {
    console.log(`Order ID: ${order.id}`);
    console.log(`  Table: ${order.table.tableNumber} (slug: ${order.table.slug})`);
    console.log(`  Status: ${order.status}`);
    console.log(`  Email: ${order.customer_email}`);
    console.log(`  Phone: ${order.phone_number}`);
    console.log(`  Total: ${order.total}`);
    console.log('-----------------------------------');
  }

  console.log('--- FETCHING ALL BILLS ---');
  const allBills = await prisma.bill.findMany({
    include: {
      order: {
        include: { table: true }
      }
    }
  });
  console.log(`Found ${allBills.length} total bills.`);
  for (const bill of allBills) {
    console.log(`Bill ID: ${bill.id}`);
    console.log(`  Bill Number: ${bill.billNumber}`);
    console.log(`  Table: ${bill.order?.table?.tableNumber}`);
    console.log(`  Payment Status: ${bill.paymentStatus}`);
    console.log(`  Payment Method: ${bill.paymentMethod}`);
    console.log(`  Email: ${bill.customer_email}`);
    console.log(`  Phone: ${bill.phone_number}`);
    console.log(`  Total: ${bill.total}`);
    console.log('-----------------------------------');
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
