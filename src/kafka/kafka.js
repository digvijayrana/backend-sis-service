const { Kafka } = require("kafkajs");
const logger = require("../logger");

const kafka = new Kafka({
  clientId: "sis-service",
  brokers: [process.env.KAFKA_BROKER || "localhost:9092"]
});

const producer = kafka.producer();

async function connectKafka() {
  try {
    await producer.connect();
    logger.info({ msg: "Kafka Connected" });
  } catch (err) {
    logger.error({ msg: "Kafka Connect Failed", err: err.message });
  }
}

async function publish(topic, message) {
  try {
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }]
    });
  } catch (err) {
    logger.error({ msg: "KAFKA_PUBLISH_FAILED", err: err.message });
  }
}

module.exports = { connectKafka, publish };
