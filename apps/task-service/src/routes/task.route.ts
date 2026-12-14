import { Router } from "express";
import * as taskController from '../controllers/task.controller'
import { validationBody } from "shared";
import { createTaskSchema } from "../schemas/task.schema";


const router = Router();

router.post('/', validationBody(createTaskSchema), taskController.createTask )
router.get('/', taskController.listTasks )
router.get('/:id', taskController.getSingleTask )
router.delete('/:id', taskController.deleteSingleTask )

export default router;