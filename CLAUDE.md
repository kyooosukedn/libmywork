# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Library Management Hub** - A full-stack Angular application for managing work resources (documents, links, videos, notes) with advanced organization through categories, tags, and search capabilities.

### Tech Stack
- **Frontend**: Angular 18+ with standalone components
- **State Management**: NgRx Signal Store (@ngrx/signals)
- **Styling**: Tailwind CSS with custom design system
- **Backend**: Node.js/Express API (to be implemented)
- **Database**: PostgreSQL (production) / JSON Server (development)
- **Type Safety**: TypeScript strict mode

## Architecture Philosophy

This project follows the **Signal Store architecture** pattern, which emphasizes:
- **Reactive state management** using Angular Signals
- **Feature-based organization** (not layer-based)
- **Smart/Dumb component separation**
- **Single source of truth** per feature domain

### Folder Structure
```
src/app/
├── core/                    # App-wide singleton services and models
│   ├── models/             # TypeScript interfaces and types
│   ├── services/           # HTTP services, auth, etc.
│   ├── interceptors/       # HTTP interceptors
│   └── guards/             # Route guards
├── shared/                  # Reusable components and utilities
│   ├── components/         # Dumb UI components (buttons, cards, inputs)
│   ├── pipes/              # Data transformation pipes
│   ├── directives/         # Custom directives
│   └── utils/              # Helper functions
├── features/                # Feature modules
│   ├── resources/          # Resource management feature
│   │   ├── data/           # Service layer, API calls
│   │   ├── feature/        # Smart components (pages)
│   │   ├── ui/             # Dumb components (presentational)
│   │   └── resources.store.ts  # Signal Store
│   ├── notes/              # Notes management
│   ├── categories/         # Category management
│   ├── tags/               # Tag management
│   └── dashboard/          # Dashboard/overview
└── layouts/                 # Page layouts (main, auth)
```

## Signal Store Pattern

### Key Concepts

1. **Store Structure**: Each feature has its own Signal Store with:
   - `withState()`: Base state definition
   - `withComputed()`: Derived/calculated values (like selectors)
   - `withMethods()`: Actions and business logic

2. **Smart vs Dumb Components**:
   - **Smart (feature/)**: Know about stores, handle logic, orchestrate
   - **Dumb (ui/)**: Receive inputs, emit outputs, pure presentation

3. **Data Flow**:
   ```
   User Action → Smart Component → Store Method → Service (API) → Store State Update → Computed Signals → UI Auto-Update
   ```

### Example Store Pattern
```typescript
export const ResourcesStore = signalStore(
  { providedIn: 'root' },

  // State
  withState({
    resources: [] as Resource[],
    loading: false,
    error: null as string | null
  }),

  // Computed (derived state)
  withComputed((store) => ({
    totalCount: computed(() => store.resources().length),
    favorites: computed(() => store.resources().filter(r => r.isFavorite))
  })),

  // Methods (actions)
  withMethods((store, resourceService = inject(ResourceService)) => ({
    async loadResources() {
      patchState(store, { loading: true });
      const resources = await firstValueFrom(resourceService.getAll());
      patchState(store, { resources, loading: false });
    }
  }))
);
```

## Development Commands

### Setup
```bash
# Install dependencies
npm install

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init

# Install Signal Store and utilities
npm install @ngrx/signals @angular-architects/ngrx-toolkit date-fns

# Development API mock server
npm install --save-dev json-server concurrently
```

### Running the Application
```bash
# Start Angular dev server only
npm start

# Start mock API server only (port 3000)
npm run api

# Start both Angular and API together (recommended for development)
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run e2e tests
npm run e2e

# Lint code
npm run lint
```

### API Development
- Mock API runs on `http://localhost:3000`
- Data stored in `db.json` at project root
- Angular proxy config redirects `/api/*` to mock API
- Swagger/OpenAPI docs will be at `/api/docs` (when backend is implemented)

## Code Conventions

### TypeScript/Angular

1. **Strict Type Safety**:
   - Always define interfaces for data models in `core/models/`
   - Use `CreateDto` and `UpdateDto` types for API operations
   - Avoid `any` type; use `unknown` if type is truly unknown

2. **Component Guidelines**:
   - Use standalone components (Angular 18+)
   - Implement `OnPush` change detection for performance
   - Use signals for reactive state in components
   - Inject services using `inject()` function, not constructor

3. **Naming Conventions**:
   - Components: `ResourceCardComponent` → `resource-card.component.ts`
   - Services: `ResourceService` → `resource.service.ts`
   - Stores: `ResourcesStore` → `resources.store.ts`
   - Models: `Resource` → `resource.model.ts`

4. **Smart Component Pattern**:
```typescript
@Component({
  selector: 'app-resources-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ResourceListComponent, SearchBarComponent]
})
export class ResourcesPageComponent {
  private store = inject(ResourcesStore);

  resources = this.store.filteredResources;  // Computed signal

  onSearch(term: string) {
    this.store.updateSearch(term);  // Action
  }
}
```

5. **Dumb Component Pattern**:
```typescript
@Component({
  selector: 'app-resource-card',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResourceCardComponent {
  @Input({ required: true }) resource!: Resource;
  @Output() favoriteClicked = new EventEmitter<string>();
}
```

### Tailwind CSS

1. **Use Design System Colors**:
   - Primary actions: `bg-primary-500 hover:bg-primary-600`
   - Danger actions: `bg-danger-500 hover:bg-danger-600`
   - Success states: `bg-success-500`

2. **Responsive Design** (mobile-first):
   ```html
   <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
   ```

3. **Dark Mode Support**:
   ```html
   <div class="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
   ```

4. **Common Patterns**:
   - Cards: `bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow p-6`
   - Buttons: `px-6 py-3 rounded-lg transition-colors duration-200`
   - Inputs: `w-full px-4 py-3 border-2 rounded-lg focus:border-primary-500`

### State Management

1. **When to Create a Store**:
   - Feature has complex state (multiple related data points)
   - State needs to be shared across multiple components
   - State has derived/computed values
   - State needs to persist across navigation

2. **When to Use Local Component State**:
   - UI-only state (dropdown open/closed, modal visible)
   - State only used in one component
   - Temporary form data (before submission)

3. **Store Organization**:
   - One store per feature domain (ResourcesStore, NotesStore)
   - Stores can depend on services but not other stores (use composition in components)
   - Use `computed()` for derived values instead of manual calculations

### Backend API (To Be Implemented)

1. **RESTful Endpoints**:
   ```
   GET    /api/resources         → List all resources
   GET    /api/resources/:id     → Get single resource
   POST   /api/resources         → Create resource
   PUT    /api/resources/:id     → Update resource
   PATCH  /api/resources/:id     → Partial update
   DELETE /api/resources/:id     → Delete resource
   ```

2. **Request/Response Format**:
   - Use DTOs for type safety
   - Include metadata in responses (total count, pagination)
   - Consistent error format:
   ```typescript
   {
     error: string,
     message: string,
     statusCode: number,
     timestamp: string
   }
   ```

3. **Authentication**:
   - JWT tokens stored in httpOnly cookies
   - Refresh token rotation
   - Auth interceptor adds tokens to requests automatically

## Common Development Scenarios

### Adding a New Feature

1. Create feature folder structure:
   ```bash
   mkdir -p src/app/features/my-feature/{data,feature,ui}
   ```

2. Define model in `core/models/my-feature.model.ts`

3. Create service in `features/my-feature/data/my-feature.service.ts`

4. Create store in `features/my-feature/my-feature.store.ts`

5. Create smart components in `features/my-feature/feature/`

6. Create dumb components in `features/my-feature/ui/`

7. Add routes in `app.routes.ts`

### Adding a Shared Component

1. Create in `shared/components/my-component/`
2. Make it standalone and fully typed
3. Design with Tailwind classes
4. Make it reusable (no business logic)
5. Document inputs/outputs with JSDoc

### Working with Forms

1. Use reactive forms with typed FormGroups:
   ```typescript
   form = new FormGroup({
     title: new FormControl<string>('', [Validators.required]),
     type: new FormControl<ResourceType>(ResourceType.Document)
   });
   ```

2. Create form components as dumb components
3. Handle submission in smart components
4. Validate on both client and server

### Error Handling

1. **HTTP Errors**: Handled in services with catchError
2. **User-Facing Errors**: Show in UI with toast/notification
3. **Form Errors**: Display inline with validation messages
4. **Store Errors**: Set error state, display in components

## Testing Strategy

### Unit Tests
- Test stores independently (actions, state updates, computed values)
- Test dumb components with component harnesses
- Test services with mocked HttpClient
- Test pipes and utilities with simple input/output

### Integration Tests
- Test smart components with real stores
- Test feature flows (create → update → delete)
- Test routing and guards

### E2E Tests
- Test critical user journeys
- Test across different screen sizes
- Test dark mode functionality

## Performance Considerations

1. **Change Detection**:
   - Use OnPush change detection on all components
   - Use signals to trigger updates efficiently
   - Avoid manual `detectChanges()` calls

2. **Bundle Size**:
   - Lazy load feature modules
   - Tree-shake unused code
   - Use dynamic imports for heavy libraries

3. **Rendering**:
   - Use `@for` with `track` for lists
   - Avoid heavy computations in templates
   - Use `computed()` for derived values

4. **Network**:
   - Implement caching in HTTP interceptor
   - Use debounce for search inputs
   - Paginate large data sets

## Deployment

### Frontend Build
```bash
npm run build
# Output in dist/ folder
# Deploy to: Vercel, Netlify, or static hosting
```

### Backend Deploy (Future)
```bash
# Docker container recommended
docker build -t library-hub-api .
docker run -p 3000:3000 library-hub-api
```

### Environment Variables
- `API_URL`: Backend API URL
- `DB_CONNECTION_STRING`: Database connection
- `JWT_SECRET`: JWT signing secret
- `NODE_ENV`: production | development

## Key Design Decisions

1. **Why Signal Store over NgRx Store?**
   - Simpler API, less boilerplate
   - Better TypeScript inference
   - Native Angular Signals integration
   - Better performance with fine-grained reactivity

2. **Why Standalone Components?**
   - Angular 18+ recommended approach
   - Simpler mental model (no NgModules)
   - Better tree-shaking
   - Easier testing

3. **Why Feature-Based Structure?**
   - Scales better than layer-based (controllers/, services/)
   - Easier to find related code
   - Can extract features into libraries
   - Clear boundaries between features

4. **Why Tailwind CSS?**
   - Faster development (no CSS files)
   - Consistent design system
   - Smaller bundle size (purges unused)
   - Great dark mode support

## Troubleshooting

### Common Issues

1. **Store not updating UI**:
   - Ensure component uses `OnPush` change detection
   - Check that you're using signals correctly `mySignal()` not `mySignal`
   - Verify computed signals have proper dependencies

2. **API calls failing**:
   - Check proxy config in `angular.json`
   - Verify mock API is running (`npm run api`)
   - Check browser network tab for CORS issues

3. **TypeScript errors**:
   - Run `npm run lint` to see all errors
   - Check that models are imported from correct path
   - Ensure strict mode is configured properly

4. **Styling not applying**:
   - Verify Tailwind config includes all component paths
   - Run `npm run build` to regenerate Tailwind
   - Check for class name typos (Tailwind is strict)

## Resources

- [Angular Signals Documentation](https://angular.dev/guide/signals)
- [NgRx Signal Store](https://ngrx.io/guide/signals)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Angular Style Guide](https://angular.dev/style-guide)
