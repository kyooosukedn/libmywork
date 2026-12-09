import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Tag, CreateTagDto } from '@core/models';

@Component({
  selector: 'app-tag-form',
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
          class="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg transform transition-all"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
              {{ isEditMode ? 'Edit Tag' : 'Create New Tag' }}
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

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Name <span class="text-danger-500">*</span>
              </label>
              <input
                type="text"
                formControlName="name"
                placeholder="Enter tag name..."
                class="input"
                [class.border-danger-500]="isFieldInvalid('name')"
              />
              <p *ngIf="isFieldInvalid('name')" class="mt-1 text-sm text-danger-600 dark:text-danger-400">
                Tag name is required (min 2 characters)
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                formControlName="description"
                rows="3"
                placeholder="Optional description..."
                class="input resize-none"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Color <span class="text-danger-500">*</span>
              </label>
              <div class="flex items-center gap-4">
                <input
                  type="color"
                  formControlName="color"
                  class="h-12 w-20 rounded cursor-pointer border-2 border-gray-300 dark:border-gray-600"
                />
                <div class="flex-1">
                  <div class="flex items-center gap-2">
                    <div
                      class="w-8 h-8 rounded-full border-2 border-gray-300 dark:border-gray-600"
                      [style.backgroundColor]="form.get('color')?.value"
                    ></div>
                    <span class="text-sm text-gray-600 dark:text-gray-400">
                      {{ form.get('color')?.value }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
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
export class TagFormComponent implements OnInit, OnChanges {
  @Input() isOpen = false;
  @Input() tag: Tag | null = null;
  @Input() isSubmitting = false;

  @Output() closed = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<CreateTagDto>();

  form!: FormGroup;

  get isEditMode(): boolean {
    return !!this.tag;
  }

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tag'] && this.form) {
      this.updateFormWithTag();
    }
    if (changes['isOpen'] && !changes['isOpen'].currentValue) {
      if (this.form) {
        this.form.reset({ color: '#3b82f6' });
      }
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      color: ['#3b82f6', Validators.required],
    });

    this.updateFormWithTag();
  }

  private updateFormWithTag(): void {
    if (this.tag) {
      this.form.patchValue({
        name: this.tag.name,
        description: this.tag.description || '',
        color: this.tag.color || '#3b82f6',
      });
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

    const tagData: CreateTagDto = {
      name: formValue.name,
      description: formValue.description || undefined,
      color: formValue.color,
    };

    this.submitted.emit(tagData);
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
