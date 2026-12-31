
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Attempting to create user...');
    const user = await prisma.user.create({
      data: {
        email: 'test_script_user@example.com',
        name: 'Test Script User',
        role: 'STUDENT',
        isApproved: false,
      },
    });
    console.log('User created successfully:', user);
  } catch (e) {
    console.error('Error creating user:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
