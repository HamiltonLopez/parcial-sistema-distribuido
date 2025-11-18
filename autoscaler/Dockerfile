FROM python:3.11-slim

WORKDIR /app

# Instalar dependencias necesarias para Docker
RUN apt-get update && \
    apt-get install -y docker.io && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

COPY webhook_receiver.py /app/
RUN pip install flask

CMD ["python", "webhook_receiver.py"]