import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

/**
 * Database Seeder
 * 
 * This script populates the database with sample data for development and testing.
 * Run with: npm run prisma:seed
 */

const prisma = new PrismaClient()

async function main() {
  console.log('Starting database seeding...')

  // Create sample users
  const hashedPassword = await bcrypt.hash('password123', 10)

  const user1 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      name: 'Alice Johnson',
      password: hashedPassword
    }
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      name: 'Bob Smith',
      password: hashedPassword
    }
  })

  const user3 = await prisma.user.upsert({
    where: { email: 'charlie@example.com' },
    update: {},
    create: {
      email: 'charlie@example.com',
      name: 'Charlie Brown',
      password: hashedPassword
    }
  })

  console.log('✓ Created users')

  // Create sample groups
  const group1 = await prisma.userGroup.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Development Team',
      description: 'Software development team members'
    }
  })

  const group2 = await prisma.userGroup.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: 'Marketing Team',
      description: 'Marketing and communications team'
    }
  })

  console.log('✓ Created groups')

  // Add users to groups
  await prisma.userGroupMapping.upsert({
    where: {
      userId_groupId: {
        userId: user1.id,
        groupId: group1.id
      }
    },
    update: {},
    create: {
      userId: user1.id,
      groupId: group1.id
    }
  })

  await prisma.userGroupMapping.upsert({
    where: {
      userId_groupId: {
        userId: user2.id,
        groupId: group1.id
      }
    },
    update: {},
    create: {
      userId: user2.id,
      groupId: group1.id
    }
  })

  await prisma.userGroupMapping.upsert({
    where: {
      userId_groupId: {
        userId: user3.id,
        groupId: group2.id
      }
    },
    update: {},
    create: {
      userId: user3.id,
      groupId: group2.id
    }
  })

  console.log('✓ Added users to groups')

  // Create sample messages
  await prisma.message.create({
    data: {
      subject: 'Welcome to the platform!',
      content: 'Hi Alice, welcome to our messaging platform. Feel free to explore!',
      senderId: user2.id,
      recipientId: user1.id
    }
  })

  await prisma.message.create({
    data: {
      subject: 'Team Meeting',
      content: 'Development team meeting scheduled for tomorrow at 10 AM.',
      senderId: user1.id,
      groupId: group1.id
    }
  })

  await prisma.message.create({
    data: {
      subject: 'Project Update',
      content: 'Great progress on the new feature! Keep up the good work.',
      senderId: user2.id,
      groupId: group1.id
    }
  })

  console.log('✓ Created sample messages')

  console.log('\nSeeding completed successfully! 🌱')
  console.log('\nSample credentials:')
  console.log('Email: alice@example.com | Password: password123')
  console.log('Email: bob@example.com | Password: password123')
  console.log('Email: charlie@example.com | Password: password123')
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
