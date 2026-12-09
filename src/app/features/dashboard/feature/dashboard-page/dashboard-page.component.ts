import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ResourcesStore } from '../../../resources/resources.store';
import { NotesStore } from '../../../notes/notes.store';
import { CategoriesStore } from '../../../categories/categories.store';
import { TagsStore } from '../../../tags/tags.store';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">
            Welcome to your Library Management Hub
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          class="card hover:shadow-xl transition-shadow cursor-pointer"
          (click)="navigateTo('/resources')"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Total Resources</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {{ resourcesStore.stats().total }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {{ resourcesStore.stats().favorites }} favorites
              </p>
            </div>
            <div class="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div
          class="card hover:shadow-xl transition-shadow cursor-pointer"
          (click)="navigateTo('/notes')"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Total Notes</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {{ notesStore.stats().total }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {{ notesStore.stats().pinned }} pinned
              </p>
            </div>
            <div class="w-12 h-12 bg-success-100 dark:bg-success-900 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-success-600 dark:text-success-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
          </div>
        </div>

        <div
          class="card hover:shadow-xl transition-shadow cursor-pointer"
          (click)="navigateTo('/categories')"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Categories</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {{ categoriesStore.stats().total }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {{ categoriesStore.stats().rootCategories }} root
              </p>
            </div>
            <div class="w-12 h-12 bg-warning-100 dark:bg-warning-900 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-warning-600 dark:text-warning-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div
          class="card hover:shadow-xl transition-shadow cursor-pointer"
          (click)="navigateTo('/tags')"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Tags</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {{ tagsStore.stats().total }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {{ tagsStore.stats().totalResources + tagsStore.stats().totalNotes }} tagged items
              </p>
            </div>
            <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div class="grid grid-cols-2 gap-3">
            <button
              (click)="navigateTo('/resources')"
              class="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div class="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div class="text-left">
                <p class="font-medium text-gray-900 dark:text-white">Add Resource</p>
                <p class="text-xs text-gray-600 dark:text-gray-400">Upload or link</p>
              </div>
            </button>

            <button
              (click)="navigateTo('/notes')"
              class="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div class="w-10 h-10 bg-success-100 dark:bg-success-900 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-success-600 dark:text-success-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div class="text-left">
                <p class="font-medium text-gray-900 dark:text-white">New Note</p>
                <p class="text-xs text-gray-600 dark:text-gray-400">Create note</p>
              </div>
            </button>

            <button
              (click)="navigateTo('/categories')"
              class="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div class="w-10 h-10 bg-warning-100 dark:bg-warning-900 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-warning-600 dark:text-warning-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div class="text-left">
                <p class="font-medium text-gray-900 dark:text-white">Add Category</p>
                <p class="text-xs text-gray-600 dark:text-gray-400">Organize items</p>
              </div>
            </button>

            <button
              (click)="navigateTo('/tags')"
              class="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div class="text-left">
                <p class="font-medium text-gray-900 dark:text-white">Create Tag</p>
                <p class="text-xs text-gray-600 dark:text-gray-400">Label content</p>
              </div>
            </button>
          </div>
        </div>

        <div class="card">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Recent Activity Summary
          </h2>
          <div class="space-y-3">
            <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div class="flex items-center gap-3">
                <div class="w-2 h-2 bg-primary-500 rounded-full"></div>
                <span class="text-sm text-gray-700 dark:text-gray-300">Resources</span>
              </div>
              <span class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ resourcesStore.stats().total }} total
              </span>
            </div>

            <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div class="flex items-center gap-3">
                <div class="w-2 h-2 bg-success-500 rounded-full"></div>
                <span class="text-sm text-gray-700 dark:text-gray-300">Notes</span>
              </div>
              <span class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ notesStore.stats().total }} total
              </span>
            </div>

            <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div class="flex items-center gap-3">
                <div class="w-2 h-2 bg-warning-500 rounded-full"></div>
                <span class="text-sm text-gray-700 dark:text-gray-300">Organization</span>
              </div>
              <span class="text-sm font-semibold text-gray-900 dark:text-white">
                {{ categoriesStore.stats().total + tagsStore.stats().total }} total
              </span>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="hasNoContent()" class="card text-center py-12">
        <div class="w-24 h-24 mx-auto mb-6 text-gray-300 dark:text-gray-600">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Welcome to Library Hub!
        </h3>
        <p class="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
          Get started by adding your first resource or note. Organize with categories and tags.
        </p>
        <div class="flex gap-4 justify-center">
          <button
            (click)="navigateTo('/resources')"
            class="btn btn-primary"
          >
            Add Resource
          </button>
          <button
            (click)="navigateTo('/notes')"
            class="btn btn-secondary"
          >
            Create Note
          </button>
        </div>
      </div>
    </div>
  `,
})
export class DashboardPageComponent implements OnInit {
  resourcesStore = inject(ResourcesStore);
  notesStore = inject(NotesStore);
  categoriesStore = inject(CategoriesStore);
  tagsStore = inject(TagsStore);
  private router = inject(Router);

  ngOnInit(): void {
    this.resourcesStore.loadResources();
    this.notesStore.loadNotes();
    this.categoriesStore.loadCategories();
    this.tagsStore.loadTags();
  }

  hasNoContent(): boolean {
    return (
      this.resourcesStore.stats().total === 0 &&
      this.notesStore.stats().total === 0
    );
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }
}
