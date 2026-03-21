FROM python:3.11-slim
WORKDIR /app
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
COPY services/ai/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY services/ai/app /app/app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8003"]
