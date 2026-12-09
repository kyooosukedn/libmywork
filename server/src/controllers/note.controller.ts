import { Response } from 'express';
import { validationResult } from 'express-validator';
import noteService, { CreateNoteDto, UpdateNoteDto } from '../services/note.service';
import { AuthRequest } from '../middleware/auth.middleware';

class NoteController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const notes = await noteService.getAll(req.userId!);
      res.json(notes);
    } catch (error) {
      console.error('Get all notes error:', error);
      res.status(500).json({ error: 'Failed to fetch notes' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const note = await noteService.getById(req.params.id, req.userId!);

      if (!note) {
        return res.status(404).json({ error: 'Note not found' });
      }

      res.json(note);
    } catch (error) {
      console.error('Get note by id error:', error);
      res.status(500).json({ error: 'Failed to fetch note' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const data: CreateNoteDto = req.body;
      const note = await noteService.create(req.userId!, data);

      res.status(201).json(note);
    } catch (error) {
      console.error('Create note error:', error);
      res.status(500).json({ error: 'Failed to create note' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const data: UpdateNoteDto = req.body;
      const note = await noteService.update(req.params.id, req.userId!, data);

      if (!note) {
        return res.status(404).json({ error: 'Note not found' });
      }

      res.json(note);
    } catch (error) {
      console.error('Update note error:', error);
      res.status(500).json({ error: 'Failed to update note' });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const success = await noteService.delete(req.params.id, req.userId!);

      if (!success) {
        return res.status(404).json({ error: 'Note not found' });
      }

      res.status(204).send();
    } catch (error) {
      console.error('Delete note error:', error);
      res.status(500).json({ error: 'Failed to delete note' });
    }
  }

  async togglePin(req: AuthRequest, res: Response) {
    try {
      const note = await noteService.togglePin(req.params.id, req.userId!);

      if (!note) {
        return res.status(404).json({ error: 'Note not found' });
      }

      res.json(note);
    } catch (error) {
      console.error('Toggle pin error:', error);
      res.status(500).json({ error: 'Failed to toggle pin' });
    }
  }
}

export default new NoteController();
