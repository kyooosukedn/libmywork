import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { getFileInfo, deleteFile } from '../middleware/upload.middleware';
import resourceService from '../services/resource.service';
import { ResourceType } from '@prisma/client';

class UploadController {
  async uploadFile(req: AuthRequest, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const fileInfo = getFileInfo(req.file);

      // Extract metadata from request body
      const { title, description, categoryId, tags } = req.body;

      // Create resource with file
      const resource = await resourceService.create(req.userId!, {
        title: title || req.file.originalname,
        description: description || `Uploaded file: ${req.file.originalname}`,
        type: ResourceType.FILE,
        filePath: fileInfo.path,
        categoryId,
        tags: tags ? JSON.parse(tags) : undefined,
      });

      res.status(201).json({
        message: 'File uploaded successfully',
        file: fileInfo,
        resource,
      });
    } catch (error) {
      console.error('Upload file error:', error);

      // Clean up uploaded file on error
      if (req.file) {
        try {
          await deleteFile(req.file.filename);
        } catch (deleteError) {
          console.error('Error cleaning up file:', deleteError);
        }
      }

      res.status(500).json({ error: 'Failed to upload file' });
    }
  }

  async uploadMultipleFiles(req: AuthRequest, res: Response) {
    try {
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const { categoryId, tags } = req.body;
      const parsedTags = tags ? JSON.parse(tags) : undefined;

      const resources = [];

      for (const file of req.files) {
        const fileInfo = getFileInfo(file);

        const resource = await resourceService.create(req.userId!, {
          title: file.originalname,
          description: `Uploaded file: ${file.originalname}`,
          type: ResourceType.FILE,
          filePath: fileInfo.path,
          categoryId,
          tags: parsedTags,
        });

        resources.push({
          file: fileInfo,
          resource,
        });
      }

      res.status(201).json({
        message: `${resources.length} files uploaded successfully`,
        uploads: resources,
      });
    } catch (error) {
      console.error('Upload multiple files error:', error);

      // Clean up uploaded files on error
      if (req.files && Array.isArray(req.files)) {
        for (const file of req.files) {
          try {
            await deleteFile(file.filename);
          } catch (deleteError) {
            console.error('Error cleaning up file:', deleteError);
          }
        }
      }

      res.status(500).json({ error: 'Failed to upload files' });
    }
  }

  async deleteFile(req: AuthRequest, res: Response) {
    try {
      const { filename } = req.params;

      // Verify resource belongs to user and get file path
      const resource = await resourceService.getAll(req.userId!);
      const targetResource = resource.find(
        (r) => r.filePath?.includes(filename)
      );

      if (!targetResource) {
        return res.status(404).json({ error: 'File not found' });
      }

      // Delete file from filesystem
      await deleteFile(filename);

      // Delete resource from database
      await resourceService.delete(targetResource.id, req.userId!);

      res.json({ message: 'File deleted successfully' });
    } catch (error) {
      console.error('Delete file error:', error);
      res.status(500).json({ error: 'Failed to delete file' });
    }
  }
}

export default new UploadController();
