import { getPool } from "shared";
import { Attachment } from "../utils/types";



export const findTaskAccess = async (taskId: string):Promise<{
  id: string;
  created_by: string;
} | null> => {
  try {
    const result  =  await getPool().query<{ id: string; created_by: string }>(
      `
        SELECT id, created_by FROM tasks WHERE id = $1
      `,
      [taskId]
    )
  
    return result.rows[0] ?? null
  } catch (error) {
    throw new Error('something went wrong in task access query')
  }
}


export const createAttachement = async (input: {
    taskId: string;
    imageUrl: string;
    publicId: string;
    uploadedBy: string;
}): Promise<Attachment> => {
   try {
     const result = await getPool().query<Attachment>(
         `
         INSERT INTO attachments (task_id, image_url, public_id, uploaded_by)  
         VALUES ($1, $2, $3, $4)
         RETURNING id, task_id, image_url, public_id, uploaded_by, created_at
         `,
         [input.taskId, input.imageUrl, input.publicId, input.uploadedBy]
     )
 
     return result.rows[0] ?? null;
   } catch (error) {
     throw new Error('something went wrong in createAttachment query')
   }
}


export const listByTaskId = async (taskId: string): Promise<Attachment[]> => {
 try {
   const result  = await getPool().query<Attachment>(
     `
     SELECT id, task_id, image_url, public_id, uploaded_by, created_at
     FROM attachments
     WHERE task_id = $1
     ORDER BY created_at DESC 
     `,
     [taskId]
   );
 
   return result.rows
 } catch (error) {
  throw new Error('Something went wrong in listby task id query')
 }
}
