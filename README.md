# Pledge & Oath Tracking Service

チャレンジ宣言・コミットメント・誓約などを記録し、進捗をフォローするプレッジ＆オース・トラッカー。

A fullstack TypeScript service for tracking pledges, commitments, and follow-through on personal and community goals.

## Overview

The Pledge & Oath Tracking Service is a Next.js-based application that helps individuals and communities track their commitments, monitor progress through regular check-ins, and maintain accountability. It's designed to integrate with broader coaching and quest systems while maintaining a clean, extensible architecture.

## Features

### Core Functionality

- **Pledge Management**: Create, view, update, and delete pledges with rich markdown descriptions
- **Check-in System**: Regular progress updates with three statuses:
  - ✓ On Track: Making good progress
  - ⚠ Struggling: Facing challenges
  - 🎉 Celebrate: Milestone achievements
- **Status Tracking**: Automatic status management (active, completed, broken, expired)
- **Personal Dashboard**: View your own pledges filtered by status
- **Admin Dashboard**: Community-wide overview with statistics and recent activity

### Technical Features

- Server-side rendering with Next.js 14 App Router
- Type-safe database access with Prisma ORM
- PostgreSQL database with proper indexing
- Markdown support for rich content
- Responsive UI with Tailwind CSS
- RESTful API endpoints
- Docker containerization
- Seed data for development
- Unit tests with Jest

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL 16
- **ORM**: Prisma 5
- **Testing**: Jest
- **Containerization**: Docker Compose

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Docker and Docker Compose (for database)
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/pledge-oath-tracking-service.git
cd pledge-oath-tracking-service
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env if needed (default values work for local development)
```

4. Start the PostgreSQL database:
```bash
npm run docker:up
```

5. Initialize the database:
```bash
npm run db:push
```

6. Seed the database with demo data:
```bash
npm run db:seed
```

7. Start the development server:
```bash
npm run dev
```

8. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Schema

### Pledge

| Field                | Type         | Description                                    |
|---------------------|--------------|------------------------------------------------|
| id                  | String       | Unique identifier (CUID)                       |
| memberId            | String       | Reference to member/user                       |
| communityId         | String       | Reference to community                         |
| title               | String       | Short title of the pledge                      |
| descriptionMarkdown | Text         | Full description in Markdown                   |
| startAt             | DateTime     | When the pledge begins                         |
| dueAt               | DateTime?    | Optional deadline                              |
| status              | PledgeStatus | active, completed, broken, expired             |
| createdAt           | DateTime     | Creation timestamp                             |
| updatedAt           | DateTime     | Last update timestamp                          |

### PledgeCheckin

| Field         | Type          | Description                              |
|--------------|---------------|------------------------------------------|
| id           | String        | Unique identifier (CUID)                 |
| pledgeId     | String        | Reference to pledge                      |
| ts           | DateTime      | Check-in timestamp                       |
| status       | CheckinStatus | on_track, struggling, celebrate          |
| notesMarkdown| Text          | Progress notes in Markdown               |
| createdAt    | DateTime      | Creation timestamp                       |

## API Endpoints

### Pledges

- `GET /api/pledges` - List pledges (filterable by memberId, communityId, status)
- `POST /api/pledges` - Create a new pledge
- `GET /api/pledges/[id]` - Get pledge details with check-ins
- `PATCH /api/pledges/[id]` - Update pledge (title, description, status, dueAt)
- `DELETE /api/pledges/[id]` - Delete a pledge

### Check-ins

- `GET /api/checkins` - List check-ins (filterable by pledgeId)
- `POST /api/checkins` - Create a new check-in

### Request/Response Examples

**Create Pledge:**
```json
POST /api/pledges
{
  "memberId": "member-001",
  "communityId": "community-001",
  "title": "Complete TypeScript Course",
  "descriptionMarkdown": "# My Learning Goal\n\nComplete advanced TS course...",
  "dueAt": "2024-12-31T23:59:59Z"
}
```

**Create Check-in:**
```json
POST /api/checkins
{
  "pledgeId": "clx123abc",
  "status": "on_track",
  "notesMarkdown": "Made great progress today! Completed 3 modules."
}
```

## Project Structure

```
pledge-oath-tracking-service/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── pledges/         # Pledge endpoints
│   │   └── checkins/        # Check-in endpoints
│   ├── pledges/             # Pledge pages
│   │   ├── [id]/           # Pledge detail page
│   │   ├── new/            # Create pledge page
│   │   └── page.tsx        # Pledges list page
│   ├── admin/              # Admin dashboard
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles
├── components/             # React components
│   ├── PledgeCard.tsx     # Pledge card component
│   ├── CheckinForm.tsx    # Check-in form
│   ├── CheckinList.tsx    # Check-ins display
│   └── PledgeActions.tsx  # Pledge action buttons
├── lib/                   # Utility libraries
│   ├── prisma.ts         # Prisma client
│   └── pledge-utils.ts   # Helper functions
├── prisma/               # Database schema & migrations
│   ├── schema.prisma    # Prisma schema
│   └── seed.ts          # Seed script
├── __tests__/           # Test files
└── docker-compose.yml   # Docker configuration
```

## Development Workflow

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:seed` - Seed database with demo data
- `npm run db:studio` - Open Prisma Studio
- `npm run docker:up` - Start Docker containers
- `npm run docker:down` - Stop Docker containers

### Database Management

**View data in Prisma Studio:**
```bash
npm run db:studio
```

**Create a migration:**
```bash
npm run db:migrate
```

**Reset database:**
```bash
npx prisma migrate reset
```

## Architecture & Design Decisions

### Clean Domain Model

The data model is intentionally simple and extensible:

- **memberId/communityId as strings**: Allows integration with external auth/community systems
- **Markdown support**: Rich content without complex editor dependencies
- **Cascade deletes**: Removing a pledge automatically removes check-ins
- **Status enums**: Type-safe status management
- **Optional due dates**: Supports both time-bound and open-ended commitments

### Future Extensibility

The architecture supports future enhancements:

- **Group pledges**: Add `isGroup` boolean and `participants` relation
- **Reminders**: Add `reminderFrequency` and reminder system
- **Categories/Tags**: Add many-to-many relation for categorization
- **Attachments**: Add file upload support for evidence
- **Comments**: Add discussion threads on pledges
- **Achievements**: Award badges for completed pledges

### Integration with Broader Ecosystem

This service is designed to integrate with:

1. **Coaching Systems**: Coaches can view member pledges and provide guidance
2. **Quest Systems**: Pledges can be linked to larger quests or challenges
3. **Community Platforms**: Communities can track collective commitments
4. **Gamification**: Completed pledges can contribute to points/levels

The clean API boundaries make integration straightforward through REST endpoints or direct database access (with appropriate permissions).

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode during development:
```bash
npm run test:watch
```

Current test coverage includes:
- Utility function tests
- Status calculation logic
- Date handling

Future testing goals:
- API endpoint tests
- Component tests
- Integration tests
- E2E tests with Playwright

## Deployment

### Environment Variables

Required for production:
- `DATABASE_URL`: PostgreSQL connection string
- `NEXT_PUBLIC_APP_URL`: Application URL

### Docker Deployment

Build and run with Docker:
```bash
docker-compose up -d
```

### Production Checklist

- [ ] Set secure `DATABASE_URL` with production credentials
- [ ] Enable HTTPS/TLS
- [ ] Set up database backups
- [ ] Configure monitoring and logging
- [ ] Add authentication/authorization
- [ ] Rate limiting on API endpoints
- [ ] Set up CI/CD pipeline
- [ ] Performance testing
- [ ] Security audit

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For issues and questions:
- Open an issue on GitHub
- Contact the development team

---

Built with ❤️ using Next.js, TypeScript, and Prisma
