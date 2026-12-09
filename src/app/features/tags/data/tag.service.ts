import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseHttpService } from '@core/services/base-http.service';
import { Tag, CreateTagDto, UpdateTagDto } from '@core/models';

@Injectable({ providedIn: 'root' })
export class TagService extends BaseHttpService {
  protected apiPath = '/tags';

  getAll(): Observable<Tag[]> {
    return this.get<Tag[]>();
  }

  getById(id: string): Observable<Tag> {
    return this.get<Tag>(`/${id}`);
  }

  getPopular(limit: number = 10): Observable<Tag[]> {
    return this.get<Tag[]>(`/popular?limit=${limit}`);
  }

  getRecent(limit: number = 10): Observable<Tag[]> {
    return this.get<Tag[]>(`/recent?limit=${limit}`);
  }

  create(dto: CreateTagDto): Observable<Tag> {
    return this.post<Tag>('', dto);
  }

  update(id: string, dto: UpdateTagDto): Observable<Tag> {
    return this.put<Tag>(`/${id}`, dto);
  }

  deleteTag(id: string): Observable<void> {
    return super.delete<void>(`/${id}`);
  }
}
