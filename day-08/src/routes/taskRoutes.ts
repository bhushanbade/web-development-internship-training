import { Router } from 'express';
import {
  createNewTask,
  getAllTasks,
  getSingleTask,
  removeTask,
  updateExistingTask
} from '../controllers/taskController.js';

const router = Router();

router.get('/', getAllTasks);
router.get('/:id', getSingleTask);
router.post('/', createNewTask);
router.patch('/:id', updateExistingTask);
router.delete('/:id', removeTask);

export default router;
