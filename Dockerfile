FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3-venv ca-certificates && rm -rf /var/lib/apt/lists/*
RUN python3 -m venv /opt/api && /opt/api/bin/pip install --no-cache-dir flask flask-cors pandas gunicorn
WORKDIR /app/DineScout/backend
COPY DineScout/backend/package*.json ./
RUN npm ci --omit=dev
COPY DineScout/backend/ ./
COPY DineScout/frontend/ ../frontend/
COPY DineScout/dataset/ ../dataset/
COPY zomato_analyis/ /app/zomato_analyis/
ENV NODE_ENV=production PORT=10000
USER node
EXPOSE 10000
CMD ["sh","-c","/opt/api/bin/gunicorn --chdir /app/zomato_analyis -b 127.0.0.1:7000 api_server:app & node importData.js && exec node server.js"]
