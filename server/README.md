# Library Hub Backend API

Backend server for the Library Management Hub application built with Express.js, TypeScript, Prisma, and PostgreSQL.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Validation**: express-validator

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- npm or yarn package manager

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Update `DATABASE_URL` with your PostgreSQL connection string:
```
DATABASE_URL="postgresql://username:password@localhost:5432/library_hub?schema=public"
```

Update JWT secrets with secure random strings.

### 3. Set Up Database

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed database with sample data
npm run prisma:seed

# (Optional) Open Prisma Studio to view data
npm run prisma:studio
```

### 4. Run the Server

```bash
# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Run production server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user

### Resources
- `GET /api/resources` - Get all resources
- `GET /api/resources/:id` - Get resource by ID
- `POST /api/resources` - Create new resource
- `PUT /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource
- `PATCH /api/resources/:id/favorite` - Toggle favorite
- `PATCH /api/resources/:id/archive` - Toggle archive

### Notes
- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get note by ID
- `POST /api/notes` - Create new note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note
- `PATCH /api/notes/:id/pin` - Toggle pin

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category
- `PATCH /api/categories/:id/move` - Move category

### Tags
- `GET /api/tags` - Get all tags
- `GET /api/tags/popular` - Get popular tags
- `GET /api/tags/recent` - Get recently used tags
- `GET /api/tags/:id` - Get tag by ID
- `POST /api/tags` - Create new tag
- `PUT /api/tags/:id` - Update tag
- `DELETE /api/tags/:id` - Delete tag

### File Upload
- `POST /api/upload/single` - Upload single file
- `POST /api/upload/multiple` - Upload multiple files
- `DELETE /api/upload/:filename` - Delete file

### Search & Analytics
- `GET /api/search?q=query&type=all` - Global search across all content
- `GET /api/search/activity` - Get recent activity
- `GET /api/search/statistics` - Get usage statistics

## Project Structure

```
server/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed data
├── src/
│   ├── config/            # Configuration files
│   │   ├── database.ts    # Prisma client
│   │   └── env.ts         # Environment variables
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Express middleware
│   │   └── auth.middleware.ts
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── utils/             # Utility functions
│   │   ├── jwt.util.ts
│   │   └── password.util.ts
│   ├── app.ts             # Express app setup
│   └── index.ts           # Server entry point
├── .env                   # Environment variables
├── .env.example           # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## Development

### Database Migrations

```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Deploy migrations to production
npx prisma migrate deploy
```

### Prisma Studio

Open Prisma Studio to view and edit database data:
```bash
npm run prisma:studio
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration | `30d` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:4200` |
| `MAX_FILE_SIZE` | Max upload file size in bytes | `10485760` |
| `UPLOAD_DIR` | Upload directory path | `./uploads` |

## Features

### Core Functionality
- **Authentication**: JWT-based auth with access and refresh tokens
- **Resources**: Manage documents, links, videos, code snippets, and files
- **Notes**: Rich text notes with markdown support
- **Categories**: Hierarchical organization with parent-child relationships
- **Tags**: Flexible tagging system with auto-creation
- **File Upload**: Support for documents, images, archives, and code files
- **Search**: Global search across resources, notes, categories, and tags
- **Analytics**: Usage statistics and recent activity tracking

### Advanced Features
- **Auto-tag creation**: Tags are created automatically when used
- **Tag metadata tracking**: Track resource/note counts and last usage
- **Circular reference prevention**: Categories cannot create circular parent chains
- **Cascade deletes**: Proper cleanup of relationships on deletion
- **File type validation**: Only allowed file types can be uploaded
- **File size limits**: Configurable max file size (default 10MB)

## Security

- Passwords are hashed with bcrypt (12 rounds)
- JWT tokens for authentication
- Refresh tokens stored in database
- CORS configured for specific origins
- Input validation on all endpoints
- SQL injection protection via Prisma
- File type validation for uploads
- Authentication required for all API endpoints (except auth)

## License

MIT
