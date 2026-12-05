import type { Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler.js';
import * as taskService from '../services/taskService.js';

function parseId(raw: string | string[]): number {
  const idStr = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(idStr);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Task id must be a positive integer', 400);
  }
  return id;
}

export function getAllTasks(req: Request, res: Response): void {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const items = taskService.listTasks(status);
  res.status(200).json({ data: items, total: items.length });
}

export function getSingleTask(req: Request, res: Response): void {
  const id = parseId(req.params.id);
  const task = taskService.getTaskById(id);
  res.status(200).json({ data: task });
}

export function createNewTask(req: Request, res: Response): void {
  const created = taskService.createTask(req.body ?? {});
  res.status(201).json({ data: created });
}

export function updateExistingTask(req: Request, res: Response): void {
  const id = parseId(req.params.id);
  const updated = taskService.updateTask(id, req.body ?? {});
  res.status(200).json({ data: updated });
}

export function removeTask(req: Request, res: Response): void {
  const id = parseId(req.params.id);
  taskService.deleteTask(id);
  res.status(204).send();
}
