import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseHttpService } from '@core/services/base-http.service';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '@core/models';

export interface MoveCategoryDto {
  parentId?: string | null;
  order?: number;
}

@Injectable({ providedIn: 'root' })
export class CategoryService extends BaseHttpService {
  protected apiPath = '/categories';

  getAll(): Observable<Category[]> {
    return this.get<Category[]>();
  }

  getById(id: string): Observable<Category> {
    return this.get<Category>(`/${id}`);
  }

  create(category: CreateCategoryDto): Observable<Category> {
    return this.post<Category>('', category);
  }

  update(id: string, updates: UpdateCategoryDto): Observable<Category> {
    return this.put<Category>(`/${id}`, updates);
  }

  deleteCategory(id: string): Observable<void> {
    return super.delete<void>(`/${id}`);
  }

  moveCategory(id: string, data: MoveCategoryDto): Observable<Category> {
    return this.patch<Category>(`/${id}/move`, data);
  }
}
