import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TagsStore } from '../../tags.store';
import { TagListComponent } from '../../ui/tag-list/tag-list.component';
import { TagFormComponent } from '../../ui/tag-form/tag-form.component';
import { Tag, CreateTagDto } from '@core/models';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-tags-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TagListComponent,
    TagFormComponent,
  ],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Tags</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">
            Manage tags for flexible cross-referencing and organization
          </p>
        </div>
        <button
          (click)="onCreateTag()"
          class="btn btn-primary"
        >
          <svg class="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Tag
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tags</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {{ stats().total }}
              </p>
            </div>
            <div class="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Tagged Resources</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {{ stats().totalResources }}
              </p>
            </div>
            <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <span class="text-2xl">📄</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Tagged Notes</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {{ stats().totalNotes }}
              </p>
            </div>
            <div class="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
              <span class="text-2xl">📝</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Most Used</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {{ stats().mostUsed?.name || '-' }}
              </p>
            </div>
            <div class="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
              <span class="text-2xl">⭐</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <div class="relative">
              <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                [(ngModel)]="searchTerm"
                (ngModelChange)="onSearchChanged($event)"
                placeholder="Search tags..."
                class="input pl-10"
              />
            </div>
          </div>
          <div class="flex gap-2">
            <select
              [(ngModel)]="sortBy"
              (ngModelChange)="onSortChanged($event)"
              class="input"
            >
              <option value="name">Name</option>
              <option value="usage">Most Used</option>
              <option value="recent">Recently Used</option>
            </select>
          </div>
        </div>
      </div>

      <div *ngIf="loading()" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>

      <div *ngIf="error()" class="card bg-danger-50 dark:bg-danger-900 border-danger-200 dark:border-danger-700">
        <div class="flex items-start gap-3">
          <svg class="w-6 h-6 text-danger-600 dark:text-danger-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div class="flex-1">
            <h3 class="text-danger-800 dark:text-danger-200 font-semibold">Error</h3>
            <p class="text-danger-700 dark:text-danger-300 mt-1">{{ error() }}</p>
          </div>
          <button
            (click)="clearError()"
            class="text-danger-600 hover:text-danger-800 dark:text-danger-400"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <app-tag-list
        [tags]="filteredTags()"
        (tagEdited)="onEditTag($event)"
        (tagDeleted)="onDeleteTag($event)"
        (createClicked)="onCreateTag()"
      />

      <app-tag-form
        [isOpen]="isFormOpen()"
        [tag]="editingTag()"
        [isSubmitting]="loading()"
        (closed)="onFormClosed()"
        (submitted)="onFormSubmitted($event)"
      />
    </div>
  `,
})
export class TagsPageComponent implements OnInit {
  private store = inject(TagsStore);
  private toastService = inject(ToastService);

  filteredTags = this.store.filteredTags;
  stats = this.store.stats;
  loading = this.store.loading;
  error = this.store.error;

  isFormOpen = signal(false);
  editingTag = signal<Tag | null>(null);
  searchTerm = '';
  sortBy = 'name';

  ngOnInit(): void {
    this.store.loadTags();
  }

  onSearchChanged(searchTerm: string): void {
    this.store.updateFilters({ search: searchTerm });
  }

  onSortChanged(sortBy: 'name' | 'usage' | 'recent'): void {
    this.store.updateFilters({ sortBy });
  }

  onEditTag(id: string): void {
    const tag = this.store.tags().find(t => t.id === id);
    if (tag) {
      this.editingTag.set(tag);
      this.isFormOpen.set(true);
    }
  }

  onDeleteTag(id: string): void {
    if (confirm('Are you sure you want to delete this tag?')) {
      this.store.deleteTag(id);
      this.toastService.success('Tag deleted successfully!');
    }
  }

  onCreateTag(): void {
    this.editingTag.set(null);
    this.isFormOpen.set(true);
  }

  onFormClosed(): void {
    this.isFormOpen.set(false);
    this.editingTag.set(null);
  }

  onFormSubmitted(data: CreateTagDto): void {
    if (this.editingTag()) {
      this.store.updateTag({
        id: this.editingTag()!.id,
        updates: data
      });
      this.toastService.success('Tag updated successfully!');
    } else {
      this.store.addTag(data);
      this.toastService.success('Tag created successfully!');
    }
    this.onFormClosed();
  }

  clearError(): void {
    this.store.clearError();
  }
}
