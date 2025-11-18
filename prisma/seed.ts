import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Clean up existing data
  await prisma.pledgeCheckin.deleteMany()
  await prisma.pledge.deleteMany()

  // Create demo pledges
  const pledge1 = await prisma.pledge.create({
    data: {
      memberId: 'member-001',
      communityId: 'community-001',
      title: 'Complete TypeScript Course',
      descriptionMarkdown: `# Learning Journey

I pledge to complete the advanced TypeScript course by the end of this month.

**Why this matters:**
- Improve my technical skills
- Contribute better to team projects
- Level up my career

**Daily commitment:** 1 hour of focused study`,
      startAt: new Date('2024-01-01'),
      dueAt: new Date('2024-01-31'),
      status: 'active',
    },
  })

  const pledge2 = await prisma.pledge.create({
    data: {
      memberId: 'member-001',
      communityId: 'community-001',
      title: 'Daily Meditation Practice',
      descriptionMarkdown: `# Mindfulness Commitment

I commit to meditating for 10 minutes every morning.

**Benefits I seek:**
- Reduced stress
- Better focus
- Emotional balance

**My schedule:** 6:00 AM every day before breakfast`,
      startAt: new Date('2024-01-01'),
      dueAt: new Date('2024-03-31'),
      status: 'active',
    },
  })

  const pledge3 = await prisma.pledge.create({
    data: {
      memberId: 'member-002',
      communityId: 'community-001',
      title: 'Launch Side Project',
      descriptionMarkdown: `# Project Launch Goal

Ship my SaaS MVP by end of Q1.

**Milestones:**
1. Complete design mockups
2. Build core features
3. Get 10 beta users
4. Launch publicly

**Weekly commitment:** 15 hours of focused work`,
      startAt: new Date('2024-01-01'),
      dueAt: new Date('2024-03-31'),
      status: 'active',
    },
  })

  const pledge4 = await prisma.pledge.create({
    data: {
      memberId: 'member-003',
      communityId: 'community-001',
      title: 'Write Technical Blog',
      descriptionMarkdown: `# Content Creation Journey

Publish one technical article every week.

**Topics to cover:**
- Web performance optimization
- System design patterns
- DevOps best practices

**Goal:** Build personal brand and help others learn`,
      startAt: new Date('2024-01-01'),
      dueAt: null, // Open-ended
      status: 'active',
    },
  })

  const pledge5 = await prisma.pledge.create({
    data: {
      memberId: 'member-001',
      communityId: 'community-001',
      title: 'Morning Run Routine',
      descriptionMarkdown: `# Fitness Challenge

Run 5km every morning for 30 days.

**Why:**
- Improve cardiovascular health
- Build discipline
- Start day with energy

Unfortunately had to stop due to injury.`,
      startAt: new Date('2023-12-01'),
      dueAt: new Date('2023-12-31'),
      status: 'broken',
    },
  })

  const pledge6 = await prisma.pledge.create({
    data: {
      memberId: 'member-002',
      communityId: 'community-002',
      title: 'Read 12 Books This Year',
      descriptionMarkdown: `# Reading Challenge

One book per month, focusing on personal development and technical books.

**Categories:**
- Leadership (4 books)
- Technical skills (4 books)
- Biographies (4 books)

Successfully completed!`,
      startAt: new Date('2023-01-01'),
      dueAt: new Date('2023-12-31'),
      status: 'completed',
    },
  })

  // Create check-ins for active pledges
  await prisma.pledgeCheckin.create({
    data: {
      pledgeId: pledge1.id,
      status: 'on_track',
      notesMarkdown: 'Completed first 3 modules. Making good progress!',
      ts: new Date('2024-01-05'),
    },
  })

  await prisma.pledgeCheckin.create({
    data: {
      pledgeId: pledge1.id,
      status: 'on_track',
      notesMarkdown: `Finished the generics chapter. This is challenging but rewarding.

**What I learned:**
- Advanced type inference
- Conditional types
- Mapped types`,
      ts: new Date('2024-01-12'),
    },
  })

  await prisma.pledgeCheckin.create({
    data: {
      pledgeId: pledge2.id,
      status: 'celebrate',
      notesMarkdown: `7 days streak! 🎉

Feeling much calmer and focused. The morning routine is really working.`,
      ts: new Date('2024-01-08'),
    },
  })

  await prisma.pledgeCheckin.create({
    data: {
      pledgeId: pledge2.id,
      status: 'struggling',
      notesMarkdown: `Missed 2 days this week due to early meetings. Need to adjust my schedule.

**Plan:** Wake up 30 minutes earlier to ensure I never miss.`,
      ts: new Date('2024-01-15'),
    },
  })

  await prisma.pledgeCheckin.create({
    data: {
      pledgeId: pledge3.id,
      status: 'on_track',
      notesMarkdown: `Design mockups are complete! Starting development this week.

**Next steps:**
- Set up project infrastructure
- Build authentication
- Create landing page`,
      ts: new Date('2024-01-10'),
    },
  })

  await prisma.pledgeCheckin.create({
    data: {
      pledgeId: pledge4.id,
      status: 'celebrate',
      notesMarkdown: `Published my first article on React Server Components! Got 500 views in first day.

**Feedback:** Lots of positive comments and questions. This is motivating!`,
      ts: new Date('2024-01-07'),
    },
  })

  console.log('✅ Seed completed successfully!')
  console.log(`Created ${6} pledges with check-ins`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
