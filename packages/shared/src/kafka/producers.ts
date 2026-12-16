import type { Producer, RecordMetadata } from "kafkajs"
import { createKafkaClient } from "./client"
import { logger } from "../logger/logger";

export const createProducer = async (clientId: string): Promise<Producer> => {
    const kafka = createKafkaClient(clientId);

    // responsible for sending records/data to the kafka topics
    const Producer = kafka.producer();


    await Producer.connect();
    logger.info({clientId}, "kafka producer connected");

    return Producer;
}


export const publishJson = async (
    producer: Producer,
    topic: string,
    payload: Record<string, unknown>,
    key?: string 
): Promise<RecordMetadata[]> => {
    const result = await producer.send({
        topic,
        messages: [
            {
                key: key ?? null,
                value: JSON.stringify(payload)
            }
        ]
    })

    logger.info({topic, payload}, 'Kafka event published')

    return result;
}


export const publishJsonSafe = async (
    producer: Producer | null,
    topic: string,
    payload: Record<string, unknown>,
    key?: string
): Promise<void> => {
    if(!producer) {
        logger.warn({topic}, 'Kafka producer is not ready')
        return
    }

    try {
        await publishJson(producer, topic, payload, key);
    } catch (error) {
        logger.error({error, topic}, 'Kafka publish failed')
    }
}
