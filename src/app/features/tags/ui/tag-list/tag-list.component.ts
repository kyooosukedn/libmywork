import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Tag } from '@core/models';
import { TagCardComponent } from '../tag-card/tag-card.component';

@Component({
  selector: 'app-tag-list',
  standalone: true,
  imports: [CommonModule, TagCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *ngIf="tags.length === 0" class="flex flex-col items-center justify-center py-16 px-4">
      <div class="w-24 h-24 mb-6 text-gray-300 dark:text-gray-600">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      </div>
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        No tags yet
      </h3>
      <p class="text-gray-600 dark:text-gray-400 text-center mb-6 max-w-sm">
        Create your first tag to cross-reference and organize your content
      </p>
      <button
        (click)="onCreateClick()"
        class="btn btn-primary"
      >
        <svg class="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Create Tag
      </button>
    </div>

    <div *ngIf="tags.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <app-tag-card
        *ngFor="let tag of tags; trackBy: trackById"
        [tag]="tag"
        (edited)="tagEdited.emit($event)"
        (deleted)="tagDeleted.emit($event)"
      />
    </div>
  `,
})
export class TagListComponent {
  @Input() tags: Tag[] = [];

  @Output() tagEdited = new EventEmitter<string>();
  @Output() tagDeleted = new EventEmitter<string>();
  @Output() createClicked = new EventEmitter<void>();

  trackById(_index: number, item: Tag): string {
    return item.id;
  }

  onCreateClick(): void {
    this.createClicked.emit();
  }
}
