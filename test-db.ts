import prisma from '@/lib/db'

async function testDatabase() {
  try {
    console.log('Testing database connection...');
    const users = await prisma.user.findMany({ take: 1 });
    console.log('Database connection successful. Found', users.length, 'users');
  } catch (error) {
    console.error('Database connection error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();
