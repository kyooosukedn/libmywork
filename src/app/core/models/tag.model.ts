export interface Tag {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
  metadata: TagMetadata;
}

export interface TagMetadata {
  resourceCount: number;
  noteCount: number;
  lastUsedAt?: Date;
}

export interface CreateTagDto {
  name: string;
  description?: string;
  color: string;
}

export interface UpdateTagDto {
  name?: string;
  description?: string;
  color?: string;
}

export interface TagFilters {
  search: string;
  sortBy: 'name' | 'usage' | 'recent';
}

export interface TagStats {
  total: number;
  totalResources: number;
  totalNotes: number;
  mostUsed: Tag | null;
}
