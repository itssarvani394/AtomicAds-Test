import { PrismaClient } from '@prisma/client';
import { UserRole, AlertSeverity, DeliveryType, TargetType } from '../types';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create teams (upsert to handle existing data)
    const engineeringTeam = await prisma.team.upsert({
      where: { name: 'Engineering' },
      update: {},
      create: {
        name: 'Engineering',
        description: 'Software development team',
      },
    });

    const marketingTeam = await prisma.team.upsert({
      where: { name: 'Marketing' },
      update: {},
      create: {
        name: 'Marketing',
        description: 'Marketing and communications team',
      },
    });

    const salesTeam = await prisma.team.upsert({
      where: { name: 'Sales' },
      update: {},
      create: {
        name: 'Sales',
        description: 'Sales and customer success team',
      },
    });

    console.log('✅ Teams created');

    // Create users (upsert to handle existing data)
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@atomicads.com' },
      update: {},
      create: {
        email: 'admin@atomicads.com',
        name: 'System Administrator',
        role: 'ADMIN',
      },
    });

    // Create a simple test user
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

    const engineeringUsers = await Promise.all([
      prisma.user.upsert({
        where: { email: 'john.doe@atomicads.com' },
        update: {},
        create: {
          email: 'john.doe@atomicads.com',
          name: 'John Doe',
          role: 'USER',
          teamId: engineeringTeam.id,
        },
      }),
      prisma.user.upsert({
        where: { email: 'jane.smith@atomicads.com' },
        update: {},
        create: {
          email: 'jane.smith@atomicads.com',
          name: 'Jane Smith',
          role: 'USER',
          teamId: engineeringTeam.id,
        },
      }),
      prisma.user.upsert({
        where: { email: 'bob.wilson@atomicads.com' },
        update: {},
        create: {
          email: 'bob.wilson@atomicads.com',
          name: 'Bob Wilson',
          role: 'USER',
          teamId: engineeringTeam.id,
        },
      }),
    ]);

    const marketingUsers = await Promise.all([
      prisma.user.create({
        data: {
          email: 'alice.brown@atomicads.com',
          name: 'Alice Brown',
          role: 'USER',
          teamId: marketingTeam.id,
        },
      }),
      prisma.user.create({
        data: {
          email: 'charlie.davis@atomicads.com',
          name: 'Charlie Davis',
          role: 'USER',
          teamId: marketingTeam.id,
        },
      }),
    ]);

    const salesUsers = await Promise.all([
      prisma.user.create({
        data: {
          email: 'diana.miller@atomicads.com',
          name: 'Diana Miller',
          role: 'USER',
          teamId: salesTeam.id,
        },
      }),
      prisma.user.create({
        data: {
          email: 'eve.jones@atomicads.com',
          name: 'Eve Jones',
          role: 'USER',
          teamId: salesTeam.id,
        },
      }),
    ]);

    console.log('✅ Users created');

    // Create sample alerts
    const alerts = await Promise.all([
      // Critical system alert for all users
      prisma.alert.create({
        data: {
          title: 'System Maintenance Scheduled',
          message: 'Our system will undergo scheduled maintenance tonight from 11 PM to 2 AM EST. Please save your work and log out before the maintenance window.',
          severity: 'CRITICAL',
          deliveryType: 'IN_APP',
          reminderFrequency: 120, // 2 hours
          startTime: new Date(),
          expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
          createdById: adminUser.id,
          alertTargets: {
            create: {
              targetType: TargetType.ORGANIZATION,
              targetId: '',
            },
          },
        },
      }),

      // Engineering team alert
      prisma.alert.create({
        data: {
          title: 'Code Review Required',
          message: 'Please review the latest pull request #1234 for the user authentication feature. Your feedback is needed by end of day.',
          severity: 'WARNING',
          deliveryType: 'IN_APP',
          reminderFrequency: 60, // 1 hour
          startTime: new Date(),
          expiryTime: new Date(Date.now() + 8 * 60 * 60 * 1000), // 8 hours from now
          createdById: adminUser.id,
          alertTargets: {
            create: {
              targetType: TargetType.TEAM,
              targetId: engineeringTeam.id,
            },
          },
        },
      }),

      // Marketing team alert
      prisma.alert.create({
        data: {
          title: 'Campaign Launch Tomorrow',
          message: 'The Q4 product launch campaign goes live tomorrow at 9 AM. Please ensure all materials are ready and stakeholders are informed.',
          severity: 'INFO',
          deliveryType: 'IN_APP',
          reminderFrequency: 240, // 4 hours
          startTime: new Date(),
          expiryTime: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours from now
          createdById: adminUser.id,
          alertTargets: {
            create: {
              targetType: TargetType.TEAM,
              targetId: marketingTeam.id,
            },
          },
        },
      }),

      // Individual user alert
      prisma.alert.create({
        data: {
          title: 'Performance Review Due',
          message: 'Your quarterly performance review is due this Friday. Please complete the self-assessment form and submit it by 5 PM.',
          severity: 'WARNING',
          deliveryType: 'IN_APP',
          reminderFrequency: 180, // 3 hours
          startTime: new Date(),
          expiryTime: new Date(Date.now() + 72 * 60 * 60 * 1000), // 72 hours from now
          createdById: adminUser.id,
          alertTargets: {
            create: {
              targetType: TargetType.USER,
              targetId: engineeringUsers[0].id,
            },
          },
        },
      }),

      // Expired alert (for testing)
      prisma.alert.create({
        data: {
          title: 'Server Update Completed',
          message: 'The server update has been completed successfully. All systems are now running on the latest version.',
          severity: 'INFO',
          deliveryType: 'IN_APP',
          reminderFrequency: 120,
          startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
          expiryTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          createdById: adminUser.id,
          alertTargets: {
            create: {
              targetType: TargetType.ORGANIZATION,
              targetId: '',
            },
          },
        },
      }),
    ]);

    console.log('✅ Alerts created');

    // Create some sample notifications and preferences
    const allUsers = [adminUser, ...engineeringUsers, ...marketingUsers, ...salesUsers];
    
    for (const alert of alerts) {
      for (const user of allUsers) {
        // Create notification
        await prisma.notification.create({
          data: {
            alertId: alert.id,
            userId: user.id,
            status: 'PENDING',
          },
        });

        // Create user preference
        await prisma.userAlertPreference.create({
          data: {
            userId: user.id,
            alertId: alert.id,
            isRead: Math.random() > 0.7, // 30% chance of being read
            isSnoozed: Math.random() > 0.9, // 10% chance of being snoozed
            snoozeUntil: Math.random() > 0.9 ? new Date(Date.now() + 2 * 60 * 60 * 1000) : null, // 2 hours from now if snoozed
          },
        });
      }
    }

    console.log('✅ Notifications and preferences created');

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Teams: ${await prisma.team.count()}`);
    console.log(`- Users: ${await prisma.user.count()}`);
    console.log(`- Alerts: ${await prisma.alert.count()}`);
    console.log(`- Notifications: ${await prisma.notification.count()}`);
    console.log(`- User Preferences: ${await prisma.userAlertPreference.count()}`);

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

