import type { Consumer, EachMessageHandler, EachMessagePayload } from "kafkajs"
import { createKafkaClient } from "./client"
import { logger } from "../logger/logger";

export const createConsumer = async (clientId: string, groupId: string): Promise<Consumer> => {
    const kafka = createKafkaClient(clientId);

    const consumer = kafka.consumer({groupId});

    await consumer.connect();

    logger.info({clientId}, 'kafka consumer connected')
    return consumer;
}   


// subscribe to the topic names
// start a poll
// call business handler for every/each message
// runconsumer(consumer, [topic1, topic2, topic3], async({message}) => insert task workflows)


export const runConsumer = async (
    consumer: Consumer,
    topics: string[],
    handler: (payload: EachMessagePayload) => Promise<void>,
    options?: { fromBeginning?: boolean}
): Promise<void> => {
    await consumer.subscribe({
        topics,
        fromBeginning: options?.fromBeginning ?? false
    });

    await consumer.run({
        eachMessage: async(payload) => {
            const { topic, partition, message } = payload;

            logger.info({
                topic,
                partition,
                offset: message.offset,
                key: message?.key?.toString()
            },
            'Kafka messages received'
        )

        await handler(payload)
        }
    })
}
