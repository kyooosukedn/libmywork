import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap, catchError, of } from 'rxjs';

import {
  Tag,
  TagFilters,
  CreateTagDto,
  UpdateTagDto,
  TagStats
} from '@core/models';
import { TagService } from './data/tag.service';

interface TagsState {
  tags: Tag[];
  selectedTag: Tag | null;
  loading: boolean;
  error: string | null;
  filters: TagFilters;
}

const initialState: TagsState = {
  tags: [],
  selectedTag: null,
  loading: false,
  error: null,
  filters: {
    search: '',
    sortBy: 'name',
  },
};

export const TagsStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),

  withComputed((store) => ({
    filteredTags: computed(() => {
      const tags = store.tags();
      const filters = store.filters();

      let filtered = tags.filter((tag) =>
        tag.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        (tag.description?.toLowerCase().includes(filters.search.toLowerCase()) ?? false)
      );

      switch (filters.sortBy) {
        case 'name':
          filtered = filtered.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'usage':
          filtered = filtered.sort((a, b) => {
            const usageA = a.metadata.resourceCount + a.metadata.noteCount;
            const usageB = b.metadata.resourceCount + b.metadata.noteCount;
            return usageB - usageA;
          });
          break;
        case 'recent':
          filtered = filtered.sort((a, b) => {
            const dateA = a.metadata.lastUsedAt ? new Date(a.metadata.lastUsedAt).getTime() : 0;
            const dateB = b.metadata.lastUsedAt ? new Date(b.metadata.lastUsedAt).getTime() : 0;
            return dateB - dateA;
          });
          break;
      }

      return filtered;
    }),

    sortedTags: computed(() => {
      const tags = store.tags();
      return [...tags].sort((a, b) => a.name.localeCompare(b.name));
    }),

    getTagById: computed(() => {
      const tags = store.tags();
      return (id: string) => tags.find(t => t.id === id);
    }),

    stats: computed((): TagStats => {
      const tags = store.tags();

      const totalResources = tags.reduce((sum, t) =>
        sum + (t.metadata.resourceCount || 0), 0
      );
      const totalNotes = tags.reduce((sum, t) =>
        sum + (t.metadata.noteCount || 0), 0
      );

      const mostUsed = tags.reduce((prev, current) => {
        const prevUsage = prev ? prev.metadata.resourceCount + prev.metadata.noteCount : 0;
        const currentUsage = current.metadata.resourceCount + current.metadata.noteCount;
        return currentUsage > prevUsage ? current : prev;
      }, null as Tag | null);

      return {
        total: tags.length,
        totalResources,
        totalNotes,
        mostUsed,
      };
    }),

    hasActiveFilters: computed(() => {
      const filters = store.filters();
      return filters.search !== '' || filters.sortBy !== 'name';
    }),
  })),

  withMethods((store, tagService = inject(TagService)) => ({
    loadTags: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() =>
          tagService.getAll().pipe(
            tap((tags: Tag[]) => {
              patchState(store, {
                tags,
                loading: false
              });
            }),
            catchError((error: Error) => {
              patchState(store, {
                error: error.message,
                loading: false
              });
              console.error('Failed to load tags:', error);
              return of([]);
            })
          )
        )
      )
    ),

    selectTag(id: string) {
      const tag = store.tags().find((t) => t.id === id) || null;
      patchState(store, { selectedTag: tag });
    },

    clearSelection() {
      patchState(store, { selectedTag: null });
    },

    addTag: rxMethod<CreateTagDto>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap((dto) =>
          tagService.create(dto).pipe(
            tap((newTag: Tag) => {
              patchState(store, {
                tags: [...store.tags(), newTag],
                loading: false,
              });
            }),
            catchError((error: Error) => {
              patchState(store, {
                error: error.message,
                loading: false
              });
              console.error('Failed to add tag:', error);
              return of(null);
            })
          )
        )
      )
    ),

    updateTag: rxMethod<{ id: string; updates: UpdateTagDto }>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(({ id, updates }) =>
          tagService.update(id, updates).pipe(
            tap((updatedTag: Tag) => {
              patchState(store, {
                tags: store.tags().map((t) =>
                  t.id === id ? updatedTag : t
                ),
                loading: false,
              });
            }),
            catchError((error: Error) => {
              patchState(store, {
                error: error.message,
                loading: false
              });
              console.error('Failed to update tag:', error);
              return of(null);
            })
          )
        )
      )
    ),

    deleteTag: rxMethod<string>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap((id) =>
          tagService.deleteTag(id).pipe(
            tap(() => {
              patchState(store, {
                tags: store.tags().filter((t) => t.id !== id),
                selectedTag:
                  store.selectedTag()?.id === id
                    ? null
                    : store.selectedTag(),
                loading: false,
              });
            }),
            catchError((error: Error) => {
              patchState(store, {
                error: error.message,
                loading: false
              });
              console.error('Failed to delete tag:', error);
              return of(null);
            })
          )
        )
      )
    ),

    updateFilters(filters: Partial<TagFilters>) {
      patchState(store, {
        filters: { ...store.filters(), ...filters },
      });
    },

    resetFilters() {
      patchState(store, { filters: initialState.filters });
    },

    clearError() {
      patchState(store, { error: null });
    },
  }))
);
