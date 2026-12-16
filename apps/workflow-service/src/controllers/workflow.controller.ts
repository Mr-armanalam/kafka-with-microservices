
import type { Request, Response, NextFunction } from "express";
import { AppError, successResponse } from "shared";
import * as workflowService from '../services/workflow.service'


const requireIdentity = (req: Request) => {
    const userId = req.header('x-user-id');
    const role = req.header('x-user-role');

    if(!role || !userId) {
        throw new AppError(401, 'Missing user identity')
    }

    return { userId, role}
}

export const listWorkflowByTask = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { userId, role } = requireIdentity(req);
        const taskId = String(req.params.taskId);
        const workflows = await workflowService.listWorkflowsByTask(taskId, userId, role);

        successResponse(res, {workflows})

    } catch (error) {
        next(error)
    }
}
