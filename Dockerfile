FROM node:20-bullseye

# ---------- Dependencias ----------
RUN apt-get update && apt-get install -y \
  openjdk-17-jre-headless \
  curl \
  && rm -rf /var/lib/apt/lists/*

# ---------- DynamoDB Local ----------
WORKDIR /dynamo
RUN curl -L https://s3.us-west-2.amazonaws.com/dynamodb-local/dynamodb_local_latest.tar.gz \
  | tar xz

# ---------- App ----------
WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# ---------- Puertos ----------
EXPOSE 3000
EXPOSE 8000

# ---------- Arranque ----------
CMD sh -c "\
  java -Djava.library.path=/dynamo/DynamoDBLocal_lib \
       -jar /dynamo/DynamoDBLocal.jar \
       -sharedDb \
       -inMemory \
       -port 8000 & \
  echo 'Waiting for DynamoDB to start...' && \
  for i in \$(seq 1 20); do \
    nc -z localhost 8000 && break; \
    echo 'waiting...' && sleep 1; \
  done && \
  node dist/main.js"
