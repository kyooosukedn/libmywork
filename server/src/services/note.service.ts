import prisma from '../config/database';
import { Note, NoteTag } from '@prisma/client';

export interface CreateNoteDto {
  title: string;
  content: string;
  categoryId?: string;
  tags?: string[];
  isPinned?: boolean;
}

export interface UpdateNoteDto {
  title?: string;
  content?: string;
  categoryId?: string | null;
  tags?: string[];
  isPinned?: boolean;
}

class NoteService {
  async getAll(userId: string): Promise<Note[]> {
    return prisma.note.findMany({
      where: { userId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
    });
  }

  async getById(id: string, userId: string): Promise<Note | null> {
    return prisma.note.findFirst({
      where: { id, userId },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });
  }

  async create(userId: string, data: CreateNoteDto): Promise<Note> {
    const note = await prisma.note.create({
      data: {
        title: data.title,
        content: data.content,
        categoryId: data.categoryId,
        isPinned: data.isPinned || false,
        userId,
      },
      include: {
        category: true,
      },
    });

    // Handle tags
    if (data.tags && data.tags.length > 0) {
      for (const tagName of data.tags) {
        // Find or create tag
        let tag = await prisma.tag.findFirst({
          where: { name: tagName, userId },
        });

        if (!tag) {
          tag = await prisma.tag.create({
            data: {
              name: tagName,
              color: '#3b82f6',
              userId,
              metadata: {
                create: {
                  resourceCount: 0,
                  noteCount: 0,
                },
              },
            },
          });
        }

        // Create note-tag relationship
        await prisma.noteTag.create({
          data: {
            noteId: note.id,
            tagId: tag.id,
          },
        });

        // Update tag metadata
        await prisma.tagMetadata.update({
          where: { tagId: tag.id },
          data: {
            noteCount: { increment: 1 },
            lastUsedAt: new Date(),
          },
        });
      }
    }

    return this.getById(note.id, userId) as Promise<Note>;
  }

  async update(
    id: string,
    userId: string,
    data: UpdateNoteDto
  ): Promise<Note | null> {
    const note = await this.getById(id, userId);
    if (!note) return null;

    // Update note
    const updated = await prisma.note.update({
      where: { id },
      data: {
        title: data.title,
        content: data.content,
        categoryId: data.categoryId,
        isPinned: data.isPinned,
      },
    });

    // Handle tags if provided
    if (data.tags) {
      // Remove existing tag relationships
      const existingTags = await prisma.noteTag.findMany({
        where: { noteId: id },
        include: { tag: true },
      });

      for (const noteTag of existingTags) {
        await prisma.noteTag.delete({
          where: { id: noteTag.id },
        });

        // Decrement tag metadata
        await prisma.tagMetadata.update({
          where: { tagId: noteTag.tagId },
          data: {
            noteCount: { decrement: 1 },
          },
        });
      }

      // Add new tags
      for (const tagName of data.tags) {
        let tag = await prisma.tag.findFirst({
          where: { name: tagName, userId },
        });

        if (!tag) {
          tag = await prisma.tag.create({
            data: {
              name: tagName,
              color: '#3b82f6',
              userId,
              metadata: {
                create: {
                  resourceCount: 0,
                  noteCount: 0,
                },
              },
            },
          });
        }

        await prisma.noteTag.create({
          data: {
            noteId: id,
            tagId: tag.id,
          },
        });

        await prisma.tagMetadata.update({
          where: { tagId: tag.id },
          data: {
            noteCount: { increment: 1 },
            lastUsedAt: new Date(),
          },
        });
      }
    }

    return this.getById(id, userId);
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const note = await this.getById(id, userId);
    if (!note) return false;

    // Get all tags to update metadata
    const noteTags = await prisma.noteTag.findMany({
      where: { noteId: id },
    });

    // Delete note (cascade will handle note-tag relationships)
    await prisma.note.delete({
      where: { id },
    });

    // Update tag metadata
    for (const noteTag of noteTags) {
      await prisma.tagMetadata.update({
        where: { tagId: noteTag.tagId },
        data: {
          noteCount: { decrement: 1 },
        },
      });
    }

    return true;
  }

  async togglePin(id: string, userId: string): Promise<Note | null> {
    const note = await this.getById(id, userId);
    if (!note) return null;

    return prisma.note.update({
      where: { id },
      data: {
        isPinned: !note.isPinned,
      },
      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });
  }
}

export default new NoteService();
