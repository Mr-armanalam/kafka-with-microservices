import { AppError, createConsumer, logger, runConsumer, TOPICS } from "shared"
import { DomainEvent } from "../utils/types";
import * as workflowRepo from '../repositories/workflow.repository'
import { convertToPublicWorkflow } from "../utils/workflow.utils";


const handleDomainEvent = async (rawData: DomainEvent) => {
    if(!rawData.eventType || !rawData.taskId || !rawData.userId) {
        logger.warn({rawData}, 'Invalid domain event ')
        return
    }

    const workflow = await workflowRepo.createWorkflow({
        taskId: rawData.taskId,
        eventType: rawData.eventType,
        message: rawData.message || rawData.eventType,
        createdBy: rawData.userId
    })

    logger.info({workflowId: workflow.id, eventType: workflow.event_type},
        'workflow row created'
    )
}

export const startKafka = async () => {
    const consumer = await createConsumer(
        'workflow-service',
        'workflow-service-group'
    );

    // run consumer
    void runConsumer(
        consumer,
        [TOPICS.TASK_EVENTS, TOPICS.MEDIA_EVENTS],
        async ({message}) => {
            const value = message.value?.toString();
            if(!value) return;

            try {
                await handleDomainEvent(JSON.parse(value) as DomainEvent);
            } catch (error) {
                logger.error({error}, 'Workflow consumer failed')
            }
        }
    )
}

export const listWorkflowsByTask = async (
    taskId: string,
    userId: string,
    role: string
) => {
    const task = await workflowRepo.findTaskOwner(taskId);;
    
    if(!task) {
        throw new AppError(404, 'Task not found')
    }

    if(role !== 'ADMIN' && task.created_by !== userId) {
        throw new AppError(403, 'Forbidden')
    }    

    const rows = await workflowRepo.listWorkflowsByTaskId(taskId)
    
    return rows.map(convertToPublicWorkflow)
}
