import { PrismaClient, ResourceType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing data
  console.log('Cleaning existing data...');
  await prisma.noteTag.deleteMany();
  await prisma.resourceTag.deleteMany();
  await prisma.tagMetadata.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.resourceMetadata.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.note.deleteMany();
  await prisma.category.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  // Create test user
  console.log('Creating test user...');
  const hashedPassword = await bcrypt.hash('password123', 12);

  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      password: hashedPassword,
      name: 'Test User',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test',
    },
  });

  console.log('✅ User created:', user.email);

  // Create categories
  console.log('Creating categories...');

  const webDevCategory = await prisma.category.create({
    data: {
      name: 'Web Development',
      description: 'Resources and notes about web development',
      color: '#3b82f6',
      icon: 'code',
      order: 0,
      userId: user.id,
    },
  });

  const frontendCategory = await prisma.category.create({
    data: {
      name: 'Frontend',
      description: 'Frontend technologies and frameworks',
      color: '#8b5cf6',
      icon: 'palette',
      order: 0,
      parentId: webDevCategory.id,
      userId: user.id,
    },
  });

  const backendCategory = await prisma.category.create({
    data: {
      name: 'Backend',
      description: 'Backend technologies and APIs',
      color: '#10b981',
      icon: 'server',
      order: 1,
      parentId: webDevCategory.id,
      userId: user.id,
    },
  });

  const designCategory = await prisma.category.create({
    data: {
      name: 'Design',
      description: 'UI/UX design resources',
      color: '#ec4899',
      icon: 'brush',
      order: 1,
      userId: user.id,
    },
  });

  const learningCategory = await prisma.category.create({
    data: {
      name: 'Learning',
      description: 'Educational resources and tutorials',
      color: '#f59e0b',
      icon: 'academic-cap',
      order: 2,
      userId: user.id,
    },
  });

  console.log('✅ Categories created:', 5);

  // Create tags
  console.log('Creating tags...');

  const angularTag = await prisma.tag.create({
    data: {
      name: 'Angular',
      color: '#dd0031',
      description: 'Angular framework',
      userId: user.id,
      metadata: {
        create: {
          resourceCount: 0,
          noteCount: 0,
        },
      },
    },
  });

  const typescriptTag = await prisma.tag.create({
    data: {
      name: 'TypeScript',
      color: '#3178c6',
      description: 'TypeScript language',
      userId: user.id,
      metadata: {
        create: {
          resourceCount: 0,
          noteCount: 0,
        },
      },
    },
  });

  const nodejsTag = await prisma.tag.create({
    data: {
      name: 'Node.js',
      color: '#68a063',
      description: 'Node.js runtime',
      userId: user.id,
      metadata: {
        create: {
          resourceCount: 0,
          noteCount: 0,
        },
      },
    },
  });

  const tailwindTag = await prisma.tag.create({
    data: {
      name: 'Tailwind CSS',
      color: '#06b6d4',
      description: 'Tailwind CSS framework',
      userId: user.id,
      metadata: {
        create: {
          resourceCount: 0,
          noteCount: 0,
        },
      },
    },
  });

  const prismaTag = await prisma.tag.create({
    data: {
      name: 'Prisma',
      color: '#2d3748',
      description: 'Prisma ORM',
      userId: user.id,
      metadata: {
        create: {
          resourceCount: 0,
          noteCount: 0,
        },
      },
    },
  });

  console.log('✅ Tags created:', 5);

  // Create resources
  console.log('Creating resources...');

  const angularDocsResource = await prisma.resource.create({
    data: {
      title: 'Angular Official Documentation',
      description: 'The official Angular documentation with guides, API reference, and tutorials',
      type: ResourceType.LINK,
      url: 'https://angular.dev',
      categoryId: frontendCategory.id,
      isFavorite: true,
      userId: user.id,
      metadata: {
        create: {
          views: 42,
        },
      },
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: angularDocsResource.id,
      tagId: angularTag.id,
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: angularDocsResource.id,
      tagId: typescriptTag.id,
    },
  });

  const ngrxSignalsResource = await prisma.resource.create({
    data: {
      title: 'NgRx Signals Documentation',
      description: 'Official documentation for NgRx Signals state management',
      type: ResourceType.LINK,
      url: 'https://ngrx.io/guide/signals',
      categoryId: frontendCategory.id,
      isFavorite: true,
      userId: user.id,
      metadata: {
        create: {
          views: 28,
        },
      },
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: ngrxSignalsResource.id,
      tagId: angularTag.id,
    },
  });

  const tailwindDocsResource = await prisma.resource.create({
    data: {
      title: 'Tailwind CSS Documentation',
      description: 'Complete guide to using Tailwind CSS utility-first framework',
      type: ResourceType.LINK,
      url: 'https://tailwindcss.com/docs',
      categoryId: designCategory.id,
      isFavorite: false,
      userId: user.id,
      metadata: {
        create: {
          views: 15,
        },
      },
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: tailwindDocsResource.id,
      tagId: tailwindTag.id,
    },
  });

  const prismaDocsResource = await prisma.resource.create({
    data: {
      title: 'Prisma Documentation',
      description: 'Learn how to use Prisma ORM with PostgreSQL, MySQL, and more',
      type: ResourceType.LINK,
      url: 'https://www.prisma.io/docs',
      categoryId: backendCategory.id,
      isFavorite: true,
      userId: user.id,
      metadata: {
        create: {
          views: 33,
        },
      },
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: prismaDocsResource.id,
      tagId: prismaTag.id,
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: prismaDocsResource.id,
      tagId: typescriptTag.id,
    },
  });

  const nodejsDocsResource = await prisma.resource.create({
    data: {
      title: 'Node.js Documentation',
      description: 'Official Node.js documentation and API reference',
      type: ResourceType.LINK,
      url: 'https://nodejs.org/docs',
      categoryId: backendCategory.id,
      isFavorite: false,
      userId: user.id,
      metadata: {
        create: {
          views: 21,
        },
      },
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: nodejsDocsResource.id,
      tagId: nodejsTag.id,
    },
  });

  const archivedResource = await prisma.resource.create({
    data: {
      title: 'Old Angular Tutorial',
      description: 'Archived tutorial from Angular 12 - kept for reference',
      type: ResourceType.VIDEO,
      url: 'https://youtube.com/example',
      categoryId: frontendCategory.id,
      isFavorite: false,
      isArchived: true,
      userId: user.id,
      metadata: {
        create: {
          views: 5,
        },
      },
    },
  });

  await prisma.resourceTag.create({
    data: {
      resourceId: archivedResource.id,
      tagId: angularTag.id,
    },
  });

  console.log('✅ Resources created:', 6);

  // Update tag metadata counts
  await prisma.tagMetadata.update({
    where: { tagId: angularTag.id },
    data: {
      resourceCount: 3,
      lastUsedAt: new Date(),
    },
  });

  await prisma.tagMetadata.update({
    where: { tagId: typescriptTag.id },
    data: {
      resourceCount: 2,
      lastUsedAt: new Date(),
    },
  });

  await prisma.tagMetadata.update({
    where: { tagId: tailwindTag.id },
    data: {
      resourceCount: 1,
      lastUsedAt: new Date(),
    },
  });

  await prisma.tagMetadata.update({
    where: { tagId: prismaTag.id },
    data: {
      resourceCount: 1,
      lastUsedAt: new Date(),
    },
  });

  await prisma.tagMetadata.update({
    where: { tagId: nodejsTag.id },
    data: {
      resourceCount: 1,
      lastUsedAt: new Date(),
    },
  });

  // Create notes
  console.log('Creating notes...');

  const angularNote = await prisma.note.create({
    data: {
      title: 'Angular Signals Best Practices',
      content: `# Angular Signals Best Practices

## Key Points
- Use signals for reactive state management
- Prefer computed() for derived values
- Use effect() sparingly, only for side effects
- Signal stores provide structured state management

## Example
\`\`\`typescript
const count = signal(0);
const doubled = computed(() => count() * 2);
\`\`\`

## Resources
- Official docs: https://angular.dev/guide/signals
- NgRx Signals: https://ngrx.io/guide/signals`,
      categoryId: frontendCategory.id,
      isPinned: true,
      userId: user.id,
    },
  });

  await prisma.noteTag.create({
    data: {
      noteId: angularNote.id,
      tagId: angularTag.id,
    },
  });

  await prisma.noteTag.create({
    data: {
      noteId: angularNote.id,
      tagId: typescriptTag.id,
    },
  });

  const prismaNote = await prisma.note.create({
    data: {
      title: 'Prisma Migration Commands',
      content: `# Prisma Migration Commands

## Development
\`\`\`bash
# Create migration
npx prisma migrate dev --name migration_name

# Generate Prisma Client
npx prisma generate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
\`\`\`

## Production
\`\`\`bash
# Deploy migrations
npx prisma migrate deploy
\`\`\`

## Tips
- Always review migrations before deploying
- Use meaningful migration names
- Test migrations on staging first`,
      categoryId: backendCategory.id,
      isPinned: true,
      userId: user.id,
    },
  });

  await prisma.noteTag.create({
    data: {
      noteId: prismaNote.id,
      tagId: prismaTag.id,
    },
  });

  const tailwindNote = await prisma.note.create({
    data: {
      title: 'Tailwind CSS Utility Classes',
      content: `# Common Tailwind Utility Classes

## Layout
- flex, grid, block, inline-block
- justify-center, items-center
- gap-4, space-y-4

## Sizing
- w-full, h-screen
- max-w-lg, min-h-screen

## Colors
- bg-blue-500, text-white
- hover:bg-blue-600
- dark:bg-gray-800

## Responsive
- sm:, md:, lg:, xl:, 2xl:

## Example
\`\`\`html
<div class="flex items-center justify-between p-4 bg-white dark:bg-gray-800">
  <h1 class="text-2xl font-bold">Title</h1>
</div>
\`\`\``,
      categoryId: designCategory.id,
      isPinned: false,
      userId: user.id,
    },
  });

  await prisma.noteTag.create({
    data: {
      noteId: tailwindNote.id,
      tagId: tailwindTag.id,
    },
  });

  const generalNote = await prisma.note.create({
    data: {
      title: 'Project Ideas',
      content: `# Project Ideas

1. **Task Management App**
   - Features: boards, lists, cards
   - Tech: Angular + Express + PostgreSQL

2. **Code Snippet Manager**
   - Features: syntax highlighting, tagging
   - Tech: Angular + MongoDB

3. **Recipe Organizer**
   - Features: ingredients, instructions, photos
   - Tech: React + Firebase

4. **Fitness Tracker**
   - Features: workouts, progress charts
   - Tech: Vue + Express + MySQL`,
      categoryId: learningCategory.id,
      isPinned: false,
      userId: user.id,
    },
  });

  console.log('✅ Notes created:', 4);

  // Update tag metadata for notes
  await prisma.tagMetadata.update({
    where: { tagId: angularTag.id },
    data: {
      noteCount: 1,
    },
  });

  await prisma.tagMetadata.update({
    where: { tagId: typescriptTag.id },
    data: {
      noteCount: 1,
    },
  });

  await prisma.tagMetadata.update({
    where: { tagId: prismaTag.id },
    data: {
      noteCount: 1,
    },
  });

  await prisma.tagMetadata.update({
    where: { tagId: tailwindTag.id },
    data: {
      noteCount: 1,
    },
  });

  console.log('✅ Tag metadata updated');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📊 Summary:');
  console.log('- Users: 1 (test@example.com / password123)');
  console.log('- Categories: 5 (2 top-level, 2 nested)');
  console.log('- Tags: 5');
  console.log('- Resources: 6 (3 favorites, 1 archived)');
  console.log('- Notes: 4 (2 pinned)');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
