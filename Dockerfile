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
  node dist/main.js"
