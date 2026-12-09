import os
import time
import pika

url = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")

while True:
    try:
        conn = pika.BlockingConnection(pika.URLParameters(url))
        break
    except Exception:
        print("En attente de RabbitMQ...")
        time.sleep(2)

ch = conn.channel()
ch.queue_declare(queue="notifications", durable=True)

def callback(channel, method, properties, body):
    print("Message reçu :", body.decode(), flush=True)
    channel.basic_ack(delivery_tag=method.delivery_tag)

ch.basic_consume(queue="notifications", on_message_callback=callback)
print("Worker prêt, en écoute sur 'notifications'...", flush=True)
ch.start_consuming()