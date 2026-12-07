import { Router } from 'express';
import { getValidated, validateRequest } from '../middleware/validate.js';
import { TaskRepository } from '../repositories/taskRepository.js';
import {
  createTaskBodySchema,
  listTasksQuerySchema,
  taskIdParamsSchema,
  updateTaskBodySchema,
  type CreateTaskBody,
  type ListTasksQuery,
  type TaskIdParams,
  type UpdateTaskBody
} from '../schemas/taskSchemas.js';
import { HttpError } from '../utils/httpError.js';

export function createTaskRouter(taskRepo: TaskRepository) {
  const router = Router();

  router.get('/', validateRequest({ query: listTasksQuerySchema }), async (_req, res, next) => {
    try {
      const { query } = getValidated<unknown, ListTasksQuery>(res);
      const result = await taskRepo.findPaginated(query);
      res.json({ data: result.items, meta: result.meta });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', validateRequest({ params: taskIdParamsSchema }), async (_req, res, next) => {
    try {
      const { params } = getValidated<unknown, unknown, TaskIdParams>(res);
      const task = await taskRepo.findById(params.id);
      if (!task) {
        throw new HttpError(`Task ${params.id} not found.`, 404, 'TASK_NOT_FOUND');
      }
      res.json({ data: task });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validateRequest({ body: createTaskBodySchema }), async (_req, res, next) => {
    try {
      const { body } = getValidated<CreateTaskBody>(res);
      const created = await taskRepo.create(body);
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/:id',
    validateRequest({ params: taskIdParamsSchema, body: updateTaskBodySchema }),
    async (_req, res, next) => {
      try {
        const { params, body } = getValidated<UpdateTaskBody, unknown, TaskIdParams>(res);
        const updated = await taskRepo.update(params.id, body);
        if (!updated) {
          throw new HttpError(`Task ${params.id} not found.`, 404, 'TASK_NOT_FOUND');
        }
        res.json({ data: updated });
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete('/:id', validateRequest({ params: taskIdParamsSchema }), async (_req, res, next) => {
    try {
      const { params } = getValidated<unknown, unknown, TaskIdParams>(res);
      const deleted = await taskRepo.delete(params.id);
      if (!deleted) {
        throw new HttpError(`Task ${params.id} not found.`, 404, 'TASK_NOT_FOUND');
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
