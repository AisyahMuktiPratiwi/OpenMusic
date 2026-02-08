require('dotenv').config();

const config = {
  app: {
    port: process.env.PORT || 5000,
    host: process.env.HOST || 'localhost'
  },

  postgres: {
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    host: process.env.PGHOST,
    port: process.env.PGPORT,
    database: process.env.PGDATABASE,
  },
  
  jwt: {
    accessTokenKey: process.env.ACCESS_TOKEN_KEY,
    refreshTokenKey: process.env.REFRESH_TOKEN_KEY,
    accessTokenAge: process.env.ACCESS_TOKEN_AGE,
  },
  
  s3: {
   
    accessKeyId: null,
    secretAccessKey: null,
    region: null,
    bucketName: null
  },
  
  rabbitMq: {
    server: process.env.RABBITMQ_SERVER,
  },
  
  redis: {
    server: process.env.REDIS_SERVER,
  },
  
  smtp: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
  },
};

module.exports = config;