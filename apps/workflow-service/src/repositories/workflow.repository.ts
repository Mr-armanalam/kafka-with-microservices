import { getPool } from "shared";
import { Workflow } from "../utils/types";

export const createWorkflow = async (input: {
    taskId: string;
    eventType: string;
    message: string;
    createdBy: string;
}) : Promise<Workflow> => {
    try {
        const result = await getPool().query<Workflow>(
            `
            INSERT INTO task_workflows (task_id, event_type, message, created_by)
            VALUES ($1, $2, $3, $4) 
            RETURNING id, task_id, event_type, message, created_by, created_at
            `,
            [input.taskId, input.eventType, input.message, input.createdBy]
        )

        return result.rows[0];
    } catch (error) {
        throw new Error('Something went wrong in create workflow query')
    }
}


export const listWorkflowsByTaskId = async (taskId: string): Promise<Workflow[]> => {
    try {
      const result = await getPool().query<Workflow>(
        `
        SELECT
          id,
          task_id AS "taskId",
          event_type AS "eventType",
          message,
          created_by AS "createdBy",
          created_at AS "createdAt"
        FROM task_workflows
        WHERE task_id = $1
        ORDER BY created_at DESC
        `,
        [taskId]
      );
  
      return result.rows;
    } catch (error) {
      throw new Error('Failed to list workflows by task ID', { cause: error });
    }
  };

export const findTaskOwner = async(taskId: string):Promise<{created_by: string} | null> => {
   try {
     const result = await getPool().query<{created_by: string}>(
         `
         SELECT created_by FROM tasks WHERE id = $1
         `,
         [taskId]
     );
 
     return result.rows[0] ?? null;
   } catch (error) {
    throw new Error ('Something went wrong in fand task owner')
   }
}
