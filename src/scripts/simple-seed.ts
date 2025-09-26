import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Starting simple database seeding...');

  try {
    // Create teams
    const engineeringTeam = await prisma.team.upsert({
      where: { name: 'Engineering' },
      update: {},
      create: {
        name: 'Engineering',
        description: 'Software development team',
      },
    });

    console.log('✅ Teams created');

    // Create admin user
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@atomicads.com' },
      update: {},
      create: {
        email: 'admin@atomicads.com',
        name: 'System Administrator',
        role: 'ADMIN',
      },
    });

    // Create test user
    const testUser = await prisma.user.upsert({
      where: { email: 'user@atomicads.com' },
      update: {},
      create: {
        email: 'user@atomicads.com',
        name: 'Test User',
        role: 'USER',
        teamId: engineeringTeam.id,
      },
    });

    console.log('✅ Users created');

    // Create a sample alert
    const sampleAlert = await prisma.alert.upsert({
      where: { id: 'sample-alert-1' },
      update: {},
      create: {
        id: 'sample-alert-1',
        title: 'Welcome to AtomicAds Alert Platform',
        message: 'This is a sample alert to demonstrate the platform functionality. You can create, manage, and track alerts through this system.',
        severity: 'INFO',
        deliveryType: 'IN_APP',
        reminderFrequency: 120,
        startTime: new Date(),
        expiryTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        createdById: adminUser.id,
        alertTargets: {
          create: {
            targetType: 'ORGANIZATION',
            targetId: '',
          },
        },
      },
    });

    console.log('✅ Sample alert created');

    console.log('🎉 Simple database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Teams: ${await prisma.team.count()}`);
    console.log(`- Users: ${await prisma.user.count()}`);
    console.log(`- Alerts: ${await prisma.alert.count()}`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
