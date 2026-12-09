# Frontend-Backend Integration Guide

This guide explains how the Angular frontend connects to the Express backend API.

## What Was Configured

### 1. Environment Configuration

**File:** [src/environments/environment.ts](src/environments/environment.ts)
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
};
```

The frontend now points to the backend API running on `http://localhost:3000`.

### 2. HTTP Interceptor for Authentication

**File:** [src/app/core/interceptors/auth.interceptor.ts](src/app/core/interceptors/auth.interceptor.ts)

- Automatically adds JWT token to all API requests
- Skips auth for login/register endpoints
- Handles token refresh on 401 errors
- Auto-retries requests with new token after refresh

Registered in [src/app/app.config.ts](src/app/app.config.ts):
```typescript
provideHttpClient(withInterceptors([authInterceptor]))
```

### 3. Authentication Service

**File:** [src/app/core/services/auth.service.ts](src/app/core/services/auth.service.ts)

New methods for backend integration:
- `register(data)` - Register new user
- `login(data)` - Login and store tokens
- `refreshToken()` - Refresh access token
- `logout()` - Logout and clear tokens
- `checkAuth()` - Verify authentication status

Tokens are stored in localStorage:
- `accessToken` - JWT access token (7 days)
- `refreshToken` - JWT refresh token (30 days)
- `currentUser` - User profile data

### 4. Updated Services

All data services now use the backend API:

#### ResourceService
[src/app/features/resources/data/resource.service.ts](src/app/features/resources/data/resource.service.ts)
- `toggleFavorite(id)` - Uses PATCH `/resources/:id/favorite`
- `toggleArchive(id)` - Uses PATCH `/resources/:id/archive`
- `update(id, updates)` - Uses PUT `/resources/:id`

#### NoteService
[src/app/features/notes/data/note.service.ts](src/app/features/notes/data/note.service.ts)
- `togglePin(id)` - Uses PATCH `/notes/:id/pin`
- `update(id, updates)` - Uses PUT `/notes/:id`

#### CategoryService
[src/app/features/categories/data/category.service.ts](src/app/features/categories/data/category.service.ts)
- `moveCategory(id, data)` - Uses PATCH `/categories/:id/move`
- `update(id, updates)` - Uses PUT `/categories/:id`

#### TagService
[src/app/features/tags/data/tag.service.ts](src/app/features/tags/data/tag.service.ts)
- `getPopular(limit)` - GET `/tags/popular`
- `getRecent(limit)` - GET `/tags/recent`
- `update(id, dto)` - Uses PUT `/tags/:id`

### 5. Updated Stores

#### ResourcesStore
[src/app/features/resources/resources.store.ts](src/app/features/resources/resources.store.ts)
- Updated `toggleFavorite()` to call backend toggle endpoint
- Added `toggleArchive()` method
- Both use optimistic updates with error rollback

#### NotesStore
[src/app/features/notes/notes.store.ts](src/app/features/notes/notes.store.ts)
- Updated `togglePin()` to call backend toggle endpoint
- Uses optimistic updates with error rollback

## Running the Full Stack Application

### Prerequisites

1. **PostgreSQL** - Must be installed and running
2. **Node.js 18+** - Required for both frontend and backend
3. **npm** - Package manager

### Step 1: Set Up Backend

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Edit .env file with your PostgreSQL credentials
# Example: DATABASE_URL="postgresql://user:password@localhost:5432/library_hub"

# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with sample data
npm run prisma:seed

# Start backend server
npm run dev
```

Backend will start on `http://localhost:3000`

**Test User Credentials:**
- Email: test@example.com
- Password: password123

### Step 2: Start Frontend

```bash
# In a new terminal, navigate to project root
cd ..

# Install dependencies (if not done already)
npm install

# Start Angular development server
npm start
```

Frontend will start on `http://localhost:4200`

### Step 3: Test the Integration

1. **Open Browser** - Navigate to `http://localhost:4200`

2. **Login** - Use test credentials:
   - Email: test@example.com
   - Password: password123

3. **Verify Data** - You should see:
   - 6 resources (3 marked as favorites)
   - 4 notes (2 pinned)
   - 5 categories
   - 5 tags

4. **Test Features**:
   - Create new resource/note
   - Toggle favorite/pin status
   - Filter by category/tags
   - Search across content
   - Update and delete items

## API Endpoints Used by Frontend

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user

### Resources
- `GET /api/resources` - Get all resources
- `GET /api/resources/:id` - Get resource details
- `POST /api/resources` - Create resource
- `PUT /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource
- `PATCH /api/resources/:id/favorite` - Toggle favorite
- `PATCH /api/resources/:id/archive` - Toggle archive

### Notes
- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get note details
- `POST /api/notes` - Create note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note
- `PATCH /api/notes/:id/pin` - Toggle pin

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category details
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category
- `PATCH /api/categories/:id/move` - Move category

### Tags
- `GET /api/tags` - Get all tags
- `GET /api/tags/popular` - Get popular tags
- `GET /api/tags/recent` - Get recently used tags
- `GET /api/tags/:id` - Get tag details
- `POST /api/tags` - Create tag
- `PUT /api/tags/:id` - Update tag
- `DELETE /api/tags/:id` - Delete tag

## Authentication Flow

1. **Login**:
   ```
   User enters credentials → AuthService.login()
   → POST /api/auth/login
   → Receive accessToken + refreshToken
   → Store tokens in localStorage
   → Update currentUser signal
   → Navigate to dashboard
   ```

2. **Authenticated Requests**:
   ```
   API call → authInterceptor
   → Add "Authorization: Bearer {token}" header
   → Send request to backend
   → Receive response
   ```

3. **Token Expiry**:
   ```
   API call → 401 Unauthorized response
   → authInterceptor catches error
   → Call AuthService.refreshToken()
   → POST /api/auth/refresh with refreshToken
   → Receive new accessToken
   → Update localStorage
   → Retry original request with new token
   ```

4. **Refresh Token Expired**:
   ```
   Refresh fails → authInterceptor catches error
   → AuthService.logout()
   → Clear localStorage
   → Navigate to /auth/login
   ```

## Data Flow

### Creating a Resource

```
1. User fills form in ResourceFormComponent
2. Form submit → ResourcesPageComponent.onSubmit()
3. ResourcesStore.addResource(dto)
4. ResourceService.create(dto)
5. POST /api/resources with JWT token
6. Backend creates resource with tags
7. Backend returns created resource
8. Store updates resources array
9. UI automatically updates via signals
```

### Toggling Favorite

```
1. User clicks favorite icon
2. ResourceCardComponent.favoriteClick.emit(id)
3. ResourcesPageComponent catches event
4. ResourcesStore.toggleFavorite(id)
5. Store optimistically updates UI (instant feedback)
6. ResourceService.toggleFavorite(id)
7. PATCH /api/resources/:id/favorite
8. Backend toggles favorite status
9. Backend returns updated resource
10. Store updates with server response
11. If error, store reverts to previous state
```

## Error Handling

### Network Errors
- Caught by service methods via `catchError`
- Error message stored in store state
- UI displays error toast/message
- Optimistic updates are rolled back

### Validation Errors
- Backend returns 400 with error details
- Frontend displays validation messages
- Form fields show inline errors

### Authentication Errors
- 401 triggers token refresh flow
- If refresh fails, user is logged out
- User redirected to login page

## CORS Configuration

Backend is configured to accept requests from the Angular frontend:

**File:** [server/src/app.ts](server/src/app.ts)
```typescript
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true,
}));
```

For production, update `CORS_ORIGIN` environment variable to match your frontend URL.

## Environment Variables

### Development
- Frontend: `http://localhost:4200`
- Backend: `http://localhost:3000`

### Production
Update these files before deploying:

**Frontend:** [src/environments/environment.prod.ts](src/environments/environment.prod.ts)
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-api-domain.com/api',
};
```

**Backend:** server/.env
```env
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com
DATABASE_URL=your-production-database-url
```

## Troubleshooting

### Backend Not Starting
- Check PostgreSQL is running
- Verify DATABASE_URL in server/.env
- Run `npm run prisma:generate` again
- Check server logs for errors

### CORS Errors
- Ensure backend CORS_ORIGIN matches frontend URL
- Check both servers are running
- Verify API calls use correct URL (http://localhost:3000)

### 401 Unauthorized
- Check localStorage for valid tokens
- Clear localStorage and login again
- Verify JWT secrets match in backend .env

### Data Not Loading
- Check Network tab in DevTools
- Verify API endpoints are correct
- Check backend logs for errors
- Ensure database is seeded with data

### Token Refresh Loop
- Clear localStorage
- Login again
- Check JWT_REFRESH_SECRET is set correctly

## Next Steps

### Optional Enhancements

1. **File Upload**:
   - Create upload component
   - Use FormData for multipart requests
   - POST to `/api/upload/single` or `/api/upload/multiple`

2. **Search Functionality**:
   - Create search service
   - Call `/api/search?q=query&type=all`
   - Display unified search results

3. **Analytics Dashboard**:
   - Call `/api/search/statistics`
   - Display charts and metrics
   - Show recent activity from `/api/search/activity`

4. **Real-time Updates**:
   - Add Socket.io to backend
   - Subscribe to events in frontend
   - Auto-refresh data on changes

5. **Offline Support**:
   - Add service worker
   - Cache API responses
   - Sync when online

## Summary

✅ Frontend configured to use backend API
✅ JWT authentication with auto-refresh
✅ All services updated for backend integration
✅ Stores use optimistic updates
✅ Error handling and rollback
✅ CORS properly configured
✅ Full authentication flow
✅ Ready for development and testing

Your full-stack application is now fully integrated and ready to use!
