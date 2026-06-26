import { prisma } from './lib/prisma.js';
import bcrypt from 'bcryptjs';

async function main() {
  const username = 'M1';
  const password = 'password123';
  const displayName = 'Manager One';

  const existing = await prisma.manager.findUnique({
    where: { username }
  });

  const passwordHash = await bcrypt.hash(password, 10);

  if (existing) {
    await prisma.manager.update({
      where: { id: existing.id },
      data: { passwordHash }
    });
    console.log(`Manager ${username} password updated to ${password}`);
  } else {
    await prisma.manager.create({
      data: {
        username,
        passwordHash,
        displayName
      }
    });
    console.log(`Manager ${username} created with password ${password}`);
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
