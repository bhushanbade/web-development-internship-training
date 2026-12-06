import { Router, type RequestHandler } from 'express';
import { authorizeRoles } from '../middleware/authMiddleware.js';
import { TaskRepository, type TaskPriority, type TaskStatus } from '../repositories/taskRepository.js';
import { HttpError } from '../utils/httpError.js';

const VALID_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
const VALID_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];

function parseTaskId(raw: string | string[]): number {
  const id = Number(Array.isArray(raw) ? raw[0] : raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError('Invalid task id.', 400);
  }
  return id;
}

export function createTaskRouter(taskRepo: TaskRepository, authenticate: RequestHandler) {
  const router = Router();

  // All task endpoints require valid JWT authentication first.
  router.use(authenticate);

  router.get('/', async (req, res, next) => {
    try {
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      if (status !== undefined && !VALID_STATUSES.includes(status as TaskStatus)) {
        throw new HttpError('Invalid status filter.', 400);
      }
      const rows = await taskRepo.findAll(status);
      res.json({ data: rows, total: rows.length });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const id = parseTaskId(req.params.id);
      const task = await taskRepo.findById(id);
      if (!task) throw new HttpError(`Task ${id} not found.`, 404);
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  });

  // Only managers and admins can create new sprint tasks.
  router.post('/', authorizeRoles('admin', 'manager'), async (req, res, next) => {
    try {
      const { title, description, priority, assignee } = req.body ?? {};
      if (typeof title !== 'string' || title.trim().length < 3) {
        throw new HttpError('Title must be at least 3 characters.', 400);
      }
      if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
        throw new HttpError('Priority must be Low, Medium, or High.', 400);
      }
      const created = await taskRepo.create({
        title,
        description,
        priority,
        assignee,
        createdBy: req.user!.sub
      });
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  });

  // Any authenticated team member can update task progress/details.
  router.patch('/:id', authorizeRoles('admin', 'manager', 'intern'), async (req, res, next) => {
    try {
      const id = parseTaskId(req.params.id);
      const { title, description, status, priority } = req.body ?? {};
      if (title !== undefined && (typeof title !== 'string' || title.trim().length < 3)) {
        throw new HttpError('Title must be at least 3 characters.', 400);
      }
      if (status !== undefined && !VALID_STATUSES.includes(status)) {
        throw new HttpError('Invalid status value.', 400);
      }
      if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
        throw new HttpError('Invalid priority value.', 400);
      }
      const updated = await taskRepo.update(id, { title, description, status, priority });
      if (!updated) throw new HttpError(`Task ${id} not found.`, 404);
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  // Only admins are permitted to permanently delete tasks.
  router.delete('/:id', authorizeRoles('admin'), async (req, res, next) => {
    try {
      const id = parseTaskId(req.params.id);
      const deleted = await taskRepo.delete(id);
      if (!deleted) throw new HttpError(`Task ${id} not found.`, 404);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
