import { getPool } from "shared";
import { Task } from "../utils/types";


export const createTask = async (input: {
    title: string;
    createdBy: string
}):Promise<Task> => {
    try {
        const result = await getPool().query<Task>(
            `
            INSERT INTO tasks (title, created_by)
            VALUES ($1, $2)
            RETURNING id, title, status, created_by, created_at, updated_at
            `,
            [input.title, input.createdBy]
        )
        
        return result.rows[0] ?? null;
    } catch (error) {
        console.log(error, '==================');
        
        throw new Error('Something went wrong in db query')
    }
}



// user and admin  - in this same function
// created 2 separate function one for admin and one for user
// listAdminTasks
// listUserTasks
// manage all places

export const listTickets = async(input: {
    userId: string;
    role: string;
}): Promise<Task[]> => {
    if(input.role === 'ADMIN') {
        
    const result = await getPool().query<Task>(
        `
        SELECT id, title, status, created_by, created_at, updated_at
        FROM tasks
        ORDER BY created_at DESC
        `
    )

    return result.rows;
    }

    const result = await getPool().query<Task>(
        `
        SELECT id, title, status, created_by, created_at, updated_at
        FROM tasks
        WHERE created_by = $1
        ORDER BY created_at DESC
        `
        , 
        [input.userId]
    )

    return result.rows
}


export const findSingTaskById = async(id: string): Promise<Task> => {
    const result = await getPool().query<Task>(
        `
            SELECT id, title, status, created_by, created_at, updated_at
            FROM tasks
            WHERE id = $1
        `
        , [id]
    )

    return result.rows[0] ?? null
}


export const deleteSingleTaskById = async(id: string): Promise<Boolean> => {
    const result = await getPool().query(
        `
        DELETE FROM tasks WHERE id = $1
        `,
        [id]
    )

    return (result.rowCount ?? 0) > 0;
}