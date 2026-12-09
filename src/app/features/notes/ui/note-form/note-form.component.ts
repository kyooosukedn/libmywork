import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Note, CreateNoteDto } from '@core/models';
import { CategoriesStore } from '../../../categories/categories.store';
import { TagsStore } from '../../../tags/tags.store';

@Component({
  selector: 'app-note-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      *ngIf="isOpen"
      class="fixed inset-0 z-50 overflow-y-auto"
      (click)="onOverlayClick($event)"
    >
      <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity"></div>

      <div class="flex min-h-screen items-center justify-center p-4">
        <div
          class="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl transform transition-all"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
              {{ isEditMode ? 'Edit Note' : 'Create New Note' }}
            </h2>
            <button
              type="button"
              (click)="onClose()"
              class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-6 space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title <span class="text-danger-500">*</span>
              </label>
              <input
                type="text"
                formControlName="title"
                placeholder="Enter note title..."
                class="input"
                [class.border-danger-500]="isFieldInvalid('title')"
              />
              <p *ngIf="isFieldInvalid('title')" class="mt-1 text-sm text-danger-600 dark:text-danger-400">
                Title is required (min 3 characters)
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Content <span class="text-danger-500">*</span>
              </label>
              <textarea
                formControlName="content"
                rows="12"
                placeholder="Write your note here... Markdown supported!"
                class="input resize-none font-mono text-sm"
                [class.border-danger-500]="isFieldInvalid('content')"
              ></textarea>
              <p *ngIf="isFieldInvalid('content')" class="mt-1 text-sm text-danger-600 dark:text-danger-400">
                Content is required (min 10 characters)
              </p>
              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Supports Markdown: **bold**, *italic*, [link](url), # heading, etc.
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select formControlName="categoryId" class="input">
                <option value="">None (Uncategorized)</option>
                <option
                  *ngFor="let category of categoriesStore.sortedCategories()"
                  [value]="category.id"
                >
                  {{ category.icon }} {{ category.name }}
                </option>
              </select>
              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Choose a category to organize this note
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </label>
              <div class="space-y-2">
                <div class="flex flex-wrap gap-2 p-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg min-h-[3rem]">
                  <div
                    *ngFor="let tag of selectedTags; let i = index"
                    class="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium text-white"
                    [style.backgroundColor]="tag.color"
                  >
                    <span>{{ tag.name }}</span>
                    <button
                      type="button"
                      (click)="removeTag(i)"
                      class="hover:bg-white hover:bg-opacity-20 rounded-full p-0.5"
                    >
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <span *ngIf="selectedTags.length === 0" class="text-gray-400 text-sm">
                    No tags selected
                  </span>
                </div>
                <select
                  (change)="onTagSelected($event)"
                  class="input"
                  #tagSelect
                >
                  <option value="">Add a tag...</option>
                  <option
                    *ngFor="let tag of availableTags()"
                    [value]="tag.id"
                  >
                    {{ tag.name }}
                  </option>
                </select>
              </div>
              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Select tags to cross-reference this note
              </p>
            </div>

            <div class="flex items-center">
              <input
                type="checkbox"
                id="isPinned"
                formControlName="isPinned"
                class="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <label for="isPinned" class="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Pin this note
              </label>
            </div>

            <div class="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                (click)="onClose()"
                class="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="form.invalid || isSubmitting"
                class="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span *ngIf="!isSubmitting">
                  {{ isEditMode ? 'Update' : 'Create' }}
                </span>
                <span *ngIf="isSubmitting" class="flex items-center gap-2">
                  <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ isEditMode ? 'Updating...' : 'Creating...' }}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class NoteFormComponent implements OnInit, OnChanges {
  @Input() isOpen = false;
  @Input() note: Note | null = null;
  @Input() isSubmitting = false;

  @Output() closed = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<CreateNoteDto>();

  categoriesStore = inject(CategoriesStore);
  tagsStore = inject(TagsStore);

  form!: FormGroup;
  selectedTags: Array<{ id: string; name: string; color: string }> = [];

  get isEditMode(): boolean {
    return !!this.note;
  }

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.categoriesStore.loadCategories();
    this.tagsStore.loadTags();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['note'] && this.form) {
      this.updateFormWithNote();
    }
    if (changes['isOpen'] && !changes['isOpen'].currentValue) {
      if (this.form) {
        this.form.reset();
        this.selectedTags = [];
      }
    }
  }

  availableTags() {
    const allTags = this.tagsStore.sortedTags();
    const selectedIds = this.selectedTags.map(t => t.id);
    return allTags.filter(tag => !selectedIds.includes(tag.id));
  }

  onTagSelected(event: Event) {
    const select = event.target as HTMLSelectElement;
    const tagId = select.value;
    if (tagId) {
      const tag = this.tagsStore.tags().find(t => t.id === tagId);
      if (tag) {
        this.selectedTags.push({
          id: tag.id,
          name: tag.name,
          color: tag.color
        });
        select.value = '';
      }
    }
  }

  removeTag(index: number) {
    this.selectedTags.splice(index, 1);
  }

  private initForm(): void {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required, Validators.minLength(10)]],
      categoryId: [''],
      isPinned: [false],
    });

    this.updateFormWithNote();
  }

  private updateFormWithNote(): void {
    if (this.note) {
      this.form.patchValue({
        title: this.note.title,
        content: this.note.content,
        categoryId: this.note.categoryId || '',
        isPinned: this.note.isPinned,
      });

      this.selectedTags = this.note.tags
        .map(tagName => {
          const tag = this.tagsStore.tags().find(t => t.name === tagName);
          return tag ? { id: tag.id, name: tag.name, color: tag.color } : null;
        })
        .filter((t): t is { id: string; name: string; color: string } => t !== null);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((key) => {
        this.form.get(key)?.markAsTouched();
      });
      return;
    }

    const formValue = this.form.value;

    const noteData: CreateNoteDto = {
      title: formValue.title,
      content: formValue.content,
      categoryId: formValue.categoryId || '1',
      tags: this.selectedTags.map(t => t.name),
      isPinned: formValue.isPinned,
      isArchived: false,
      metadata: {},
    };

    this.submitted.emit(noteData);
  }

  onClose(): void {
    this.closed.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }
}
