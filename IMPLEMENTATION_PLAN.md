# Implementation Plan - Resources Feature (Step-by-Step)

## 🎯 Goal
Build the **Resources Management Feature** completely from scratch, following Signal Store architecture patterns. Once complete, this will serve as a template for all other features.

---

## 📋 What We're Building

### Feature: Resources Management
**Purpose**: Organize and manage work resources (documents, links, videos, code snippets, files)

**User Stories**:
1. ✅ As a user, I can view all my resources in a grid/list
2. ✅ As a user, I can search and filter resources
3. ✅ As a user, I can create a new resource
4. ✅ As a user, I can edit an existing resource
5. ✅ As a user, I can delete a resource
6. ✅ As a user, I can mark resources as favorites
7. ✅ As a user, I can organize resources by category and tags

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    RESOURCES FEATURE                         │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                 PRESENTATION LAYER                    │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │   SMART COMPONENTS (feature/)                  │  │  │
│  │  │   - ResourcesPageComponent (orchestrator)      │  │  │
│  │  │   - ResourceDetailPageComponent                │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                        ↓                              │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │   DUMB COMPONENTS (ui/)                        │  │  │
│  │  │   - ResourceListComponent                      │  │  │
│  │  │   - ResourceCardComponent                      │  │  │
│  │  │   - ResourceFormComponent                      │  │  │
│  │  │   - ResourceFiltersComponent                   │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                            ↕                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              STATE MANAGEMENT LAYER                   │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │   ResourcesStore (Signal Store)                │  │  │
│  │  │   - State (resources, loading, filters)        │  │  │
│  │  │   - Computed (filteredResources, stats)        │  │  │
│  │  │   - Methods (loadResources, addResource, etc)  │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                            ↕                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  DATA LAYER                           │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │   ResourceService (HTTP Client)                │  │  │
│  │  │   - getAll()                                   │  │  │
│  │  │   - getById(id)                                │  │  │
│  │  │   - create(resource)                           │  │  │
│  │  │   - update(id, resource)                       │  │  │
│  │  │   - delete(id)                                 │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                            ↕                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  MODELS LAYER                         │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │   Resource Interface                           │  │  │
│  │  │   ResourceType Enum                            │  │  │
│  │  │   ResourceFilters Interface                    │  │  │
│  │  │   CreateResourceDto Type                       │  │  │
│  │  │   UpdateResourceDto Type                       │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                            ↕                                 │
│                      MOCK API (JSON Server)                  │
│                      /api/resources                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram

```
USER INTERACTION
      ↓
┌─────────────────────────────────────────┐
│  Smart Component                         │
│  (ResourcesPageComponent)                │
│                                          │
│  - Injects ResourcesStore                │
│  - Accesses computed signals             │
│  - Calls store methods                   │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│  Signal Store                            │
│  (ResourcesStore)                        │
│                                          │
│  State:                                  │
│  - resources: Resource[]                 │
│  - loading: boolean                      │
│  - selectedResource: Resource | null     │
│  - filters: ResourceFilters              │
│                                          │
│  Computed:                               │
│  - filteredResources (auto-updates!)     │
│  - favoriteResources                     │
│  - resourcesByType                       │
│  - totalCount                            │
│                                          │
│  Methods:                                │
│  - loadResources()                       │
│  - addResource(resource)                 │
│  - updateResource(id, updates)           │
│  - deleteResource(id)                    │
│  - toggleFavorite(id)                    │
│  - updateFilters(filters)                │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│  Service Layer                           │
│  (ResourceService)                       │
│                                          │
│  - Handles HTTP calls                    │
│  - Returns Observables                   │
│  - Error handling                        │
└─────────────────────────────────────────┘
      ↓
┌─────────────────────────────────────────┐
│  Backend API                             │
│  (JSON Server - Mock API)                │
│                                          │
│  GET    /api/resources                   │
│  POST   /api/resources                   │
│  PUT    /api/resources/:id               │
│  DELETE /api/resources/:id               │
└─────────────────────────────────────────┘
```

---

## 📝 Implementation Phases

We'll build this in **5 clear phases**, each building on the previous:

### Phase 1: Foundation (Models & Types) ✅
**Goal**: Define the data structure
**Files**: `core/models/resource.model.ts`
**Time**: 15 minutes

### Phase 2: Data Layer (Service) ✅
**Goal**: Create HTTP service to communicate with API
**Files**: `features/resources/data/resource.service.ts`
**Time**: 20 minutes

### Phase 3: State Management (Signal Store) ✅
**Goal**: Create reactive state management
**Files**: `features/resources/resources.store.ts`
**Time**: 30 minutes

### Phase 4: UI Components (Dumb) ✅
**Goal**: Build presentational components
**Files**: Multiple files in `features/resources/ui/`
**Time**: 45 minutes

### Phase 5: Integration (Smart Components) ✅
**Goal**: Connect everything together
**Files**: `features/resources/feature/resources-page/`
**Time**: 30 minutes

**Total Time**: ~2.5 hours for complete feature

---

## 🎨 Design System

### Visual Design
```
┌────────────────────────────────────────────────────────────────┐
│  Resources                                          [+ Add]     │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [Search...........................] [🔍]  [Filter ▼] [Sort ▼] │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ 📄 Document  │  │ 🔗 Link      │  │ 🎥 Video     │        │
│  │              │  │              │  │              │        │
│  │ React Guide  │  │ Angular Docs │  │ CSS Tutorial │        │
│  │              │  │              │  │              │        │
│  │ #react #js   │  │ #angular     │  │ #css #design │        │
│  │ ⭐ Favorite   │  │              │  │ ⭐ Favorite   │        │
│  │              │  │              │  │              │        │
│  │ [Edit] [Del] │  │ [Edit] [Del] │  │ [Edit] [Del] │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ 💻 Code      │  │ 📄 Document  │  │ 🔗 Link      │        │
│  │              │  │              │  │              │        │
│  │ ... more resources ...                                      │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

### Color Coding by Type
- 📄 **Document**: Blue (primary-500)
- 🔗 **Link**: Green (success-500)
- 🎥 **Video**: Purple (secondary-500)
- 💻 **Code**: Orange (warning-500)
- 📁 **File**: Gray (secondary-600)

### Component Hierarchy
```
ResourcesPageComponent (Smart)
├── SearchBarComponent
├── ResourceFiltersComponent
│   ├── TypeFilter
│   ├── CategoryFilter
│   └── TagFilter
├── ResourceListComponent
│   └── ResourceCardComponent (repeated)
│       ├── ResourceTypeIcon
│       ├── ResourceTitle
│       ├── ResourceDescription
│       ├── ResourceTags
│       └── ResourceActions
└── ResourceFormModal
    ├── FormInputs
    └── FormActions
```

---

## 📦 Phase 1: Foundation (Models & Types)

### Step 1.1: Create Resource Model

**File**: `src/app/core/models/resource.model.ts`

**What we're doing**: Define the shape of our data
**Why**: TypeScript needs to know what a Resource looks like
**Result**: Type-safe data structures

```typescript
// Resource Types
export enum ResourceType {
  Document = 'document',
  Link = 'link',
  Video = 'video',
  Code = 'code',
  File = 'file',
}

// Main Resource Interface
export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  url?: string;              // For links and videos
  filePath?: string;         // For uploaded files
  categoryId: string;
  tags: string[];
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  metadata: ResourceMetadata;
}

// Additional Metadata
export interface ResourceMetadata {
  size?: number;            // File size in bytes
  fileType?: string;        // MIME type
  author?: string;
  readTime?: string;        // "5 min read"
  lastAccessed?: Date;
}

// Filters for searching/filtering
export interface ResourceFilters {
  search: string;
  type: ResourceType | null;
  categoryId: string | null;
  tags: string[];
  isFavorite: boolean;
  isArchived: boolean;
}

// DTOs (Data Transfer Objects)
export type CreateResourceDto = Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateResourceDto = Partial<Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>>;
```

### Step 1.2: Create Index File

**File**: `src/app/core/models/index.ts`

```typescript
export * from './resource.model';
// Export other models here as we create them
```

---

## 🌐 Phase 2: Data Layer (Service)

### Step 2.1: Create Base HTTP Service

**File**: `src/app/core/services/base-http.service.ts`

**What we're doing**: Create reusable HTTP wrapper
**Why**: DRY principle - error handling in one place
**Result**: Clean, consistent API calls

```typescript
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '@environments/environment';

export abstract class BaseHttpService {
  protected http = inject(HttpClient);
  protected abstract apiPath: string;

  protected get apiUrl(): string {
    return `${environment.apiUrl}${this.apiPath}`;
  }

  protected handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error ${error.status}: ${error.message}`;
    }

    console.error('HTTP Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  protected get<T>(endpoint: string = ''): Observable<T> {
    return this.http
      .get<T>(`${this.apiUrl}${endpoint}`)
      .pipe(catchError(this.handleError));
  }

  protected post<T>(endpoint: string = '', data: any): Observable<T> {
    return this.http
      .post<T>(`${this.apiUrl}${endpoint}`, data)
      .pipe(catchError(this.handleError));
  }

  protected put<T>(endpoint: string = '', data: any): Observable<T> {
    return this.http
      .put<T>(`${this.apiUrl}${endpoint}`, data)
      .pipe(catchError(this.handleError));
  }

  protected patch<T>(endpoint: string = '', data: any): Observable<T> {
    return this.http
      .patch<T>(`${this.apiUrl}${endpoint}`, data)
      .pipe(catchError(this.handleError));
  }

  protected delete<T>(endpoint: string = ''): Observable<T> {
    return this.http
      .delete<T>(`${this.apiUrl}${endpoint}`)
      .pipe(catchError(this.handleError));
  }
}
```

### Step 2.2: Create Resource Service

**File**: `src/app/features/resources/data/resource.service.ts`

**What we're doing**: Implement CRUD operations for resources
**Why**: Separate data fetching from UI logic
**Result**: Clean API communication layer

```typescript
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseHttpService } from '@core/services/base-http.service';
import { Resource, CreateResourceDto, UpdateResourceDto } from '@core/models';

@Injectable({ providedIn: 'root' })
export class ResourceService extends BaseHttpService {
  protected apiPath = '/resources';

  getAll(): Observable<Resource[]> {
    return this.get<Resource[]>();
  }

  getById(id: string): Observable<Resource> {
    return this.get<Resource>(`/${id}`);
  }

  create(resource: CreateResourceDto): Observable<Resource> {
    return this.post<Resource>('', resource);
  }

  update(id: string, updates: UpdateResourceDto): Observable<Resource> {
    return this.patch<Resource>(`/${id}`, updates);
  }

  delete(id: string): Observable<void> {
    return this.delete<void>(`/${id}`);
  }

  toggleFavorite(id: string, isFavorite: boolean): Observable<Resource> {
    return this.patch<Resource>(`/${id}`, { isFavorite });
  }
}
```

---

## 🏪 Phase 3: State Management (Signal Store)

### Step 3.1: Create Resources Store

**File**: `src/app/features/resources/resources.store.ts`

**What we're doing**: Create reactive state management with Signal Store
**Why**: Single source of truth, automatic UI updates
**Result**: Powerful, reactive state management

```typescript
import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';

import { Resource, ResourceFilters, ResourceType, CreateResourceDto, UpdateResourceDto } from '@core/models';
import { ResourceService } from './data/resource.service';

// Define the state shape
interface ResourcesState {
  resources: Resource[];
  selectedResource: Resource | null;
  loading: boolean;
  error: string | null;
  filters: ResourceFilters;
}

// Initial state
const initialState: ResourcesState = {
  resources: [],
  selectedResource: null,
  loading: false,
  error: null,
  filters: {
    search: '',
    type: null,
    categoryId: null,
    tags: [],
    isFavorite: false,
    isArchived: false,
  },
};

export const ResourcesStore = signalStore(
  { providedIn: 'root' },

  // STATE
  withState(initialState),

  // COMPUTED (Derived State)
  withComputed((store) => ({
    // Filtered resources based on current filters
    filteredResources: computed(() => {
      const resources = store.resources();
      const filters = store.filters();

      return resources.filter((resource) => {
        // Search filter
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          const matchesSearch =
            resource.title.toLowerCase().includes(searchLower) ||
            resource.description.toLowerCase().includes(searchLower);
          if (!matchesSearch) return false;
        }

        // Type filter
        if (filters.type && resource.type !== filters.type) {
          return false;
        }

        // Category filter
        if (filters.categoryId && resource.categoryId !== filters.categoryId) {
          return false;
        }

        // Tags filter
        if (filters.tags.length > 0) {
          const hasAllTags = filters.tags.every((tag) =>
            resource.tags.includes(tag)
          );
          if (!hasAllTags) return false;
        }

        // Favorite filter
        if (filters.isFavorite && !resource.isFavorite) {
          return false;
        }

        // Archived filter
        if (resource.isArchived !== filters.isArchived) {
          return false;
        }

        return true;
      });
    }),

    // Favorite resources
    favoriteResources: computed(() =>
      store.resources().filter((r) => r.isFavorite && !r.isArchived)
    ),

    // Resources by type
    resourcesByType: computed(() => {
      const resources = store.resources();
      return {
        documents: resources.filter((r) => r.type === ResourceType.Document),
        links: resources.filter((r) => r.type === ResourceType.Link),
        videos: resources.filter((r) => r.type === ResourceType.Video),
        code: resources.filter((r) => r.type === ResourceType.Code),
        files: resources.filter((r) => r.type === ResourceType.File),
      };
    }),

    // Statistics
    stats: computed(() => {
      const resources = store.resources();
      return {
        total: resources.length,
        favorites: resources.filter((r) => r.isFavorite).length,
        archived: resources.filter((r) => r.isArchived).length,
        byType: {
          documents: resources.filter((r) => r.type === ResourceType.Document).length,
          links: resources.filter((r) => r.type === ResourceType.Link).length,
          videos: resources.filter((r) => r.type === ResourceType.Video).length,
          code: resources.filter((r) => r.type === ResourceType.Code).length,
          files: resources.filter((r) => r.type === ResourceType.File).length,
        },
      };
    }),
  })),

  // METHODS (Actions)
  withMethods((store, resourceService = inject(ResourceService)) => ({
    // Load all resources
    loadResources: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() =>
          resourceService.getAll().pipe(
            tapResponse({
              next: (resources) => patchState(store, { resources, loading: false }),
              error: (error: Error) =>
                patchState(store, { error: error.message, loading: false }),
            })
          )
        )
      )
    ),

    // Select a resource
    selectResource(id: string) {
      const resource = store.resources().find((r) => r.id === id) || null;
      patchState(store, { selectedResource: resource });
    },

    // Clear selected resource
    clearSelection() {
      patchState(store, { selectedResource: null });
    },

    // Add new resource
    addResource: rxMethod<CreateResourceDto>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap((dto) =>
          resourceService.create(dto).pipe(
            tapResponse({
              next: (newResource) =>
                patchState(store, {
                  resources: [...store.resources(), newResource],
                  loading: false,
                }),
              error: (error: Error) =>
                patchState(store, { error: error.message, loading: false }),
            })
          )
        )
      )
    ),

    // Update resource
    updateResource: rxMethod<{ id: string; updates: UpdateResourceDto }>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(({ id, updates }) =>
          resourceService.update(id, updates).pipe(
            tapResponse({
              next: (updatedResource) =>
                patchState(store, {
                  resources: store.resources().map((r) =>
                    r.id === id ? updatedResource : r
                  ),
                  loading: false,
                }),
              error: (error: Error) =>
                patchState(store, { error: error.message, loading: false }),
            })
          )
        )
      )
    ),

    // Delete resource
    deleteResource: rxMethod<string>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap((id) =>
          resourceService.delete(id).pipe(
            tapResponse({
              next: () =>
                patchState(store, {
                  resources: store.resources().filter((r) => r.id !== id),
                  loading: false,
                }),
              error: (error: Error) =>
                patchState(store, { error: error.message, loading: false }),
            })
          )
        )
      )
    ),

    // Toggle favorite
    toggleFavorite(id: string) {
      const resource = store.resources().find((r) => r.id === id);
      if (resource) {
        const isFavorite = !resource.isFavorite;
        resourceService.toggleFavorite(id, isFavorite).subscribe({
          next: (updated) =>
            patchState(store, {
              resources: store.resources().map((r) =>
                r.id === id ? updated : r
              ),
            }),
        });
      }
    },

    // Update filters
    updateFilters(filters: Partial<ResourceFilters>) {
      patchState(store, {
        filters: { ...store.filters(), ...filters },
      });
    },

    // Reset filters
    resetFilters() {
      patchState(store, { filters: initialState.filters });
    },
  }))
);
```

---

## 🎨 Phase 4: UI Components (Dumb)

### Component Structure
```
features/resources/ui/
├── resource-card/
│   ├── resource-card.component.ts
│   └── resource-card.component.spec.ts
├── resource-list/
│   ├── resource-list.component.ts
│   └── resource-list.component.spec.ts
├── resource-form/
│   ├── resource-form.component.ts
│   └── resource-form.component.spec.ts
└── resource-filters/
    ├── resource-filters.component.ts
    └── resource-filters.component.spec.ts
```

I'll provide the code for each component in the next steps...

---

## 🔗 Phase 5: Integration (Smart Components)

This is where we connect the Store to the UI components and make everything work together.

---

## 🚀 Next Steps

Now that you have the plan, we can:

1. **Start with Phase 1** - Create the models (easiest, ~15 min)
2. **Move to Phase 2** - Build the service layer
3. **Continue sequentially** through each phase

Would you like me to:
- ✅ **Start implementing Phase 1 now** (create the models)?
- ✅ **Create all UI component files** with the code?
- ✅ **Explain any specific part** in more detail?

Regarding **MCP Server**: We don't need one right now because:
- ✅ We have `json-server` as our mock API
- ✅ It's perfect for development
- 💡 Later, we can add an MCP server for database integration when building the real backend

Let me know how you want to proceed! 🚀
