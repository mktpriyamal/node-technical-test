import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

interface EnvironmentConfig {
  database: {
    url: string;
  };
  server: {
    port: number;
    nodeEnv: string;
  };
  cors: {
    origin: string;
  };
  documentation: {
    enabled: boolean;
    path: string;
    title: string;
    version: string;
    description: string;
  };
}

function validateEnvironmentVariables(): void {
  const requiredVariables = ['DATABASE_URL', 'PORT', 'NODE_ENV', 'CORS_ORIGIN'];
  const missingVariables: string[] = [];

  for (const variable of requiredVariables) {
    if (!process.env[variable]) {
      missingVariables.push(variable);
    }
  }

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(', ')}\n` +
      'Please ensure all required variables are set in your .env file.'
    );
  }
}

function loadConfiguration(): EnvironmentConfig {
  validateEnvironmentVariables();

  const port = parseInt(process.env.PORT || '3000', 10);
  if (isNaN(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: ${process.env.PORT}. Must be a number between 1 and 65535.`);
  }

  return {
    database: {
      url: process.env.DATABASE_URL!,
    },
    server: {
      port,
      nodeEnv: process.env.NODE_ENV!,
    },
    cors: {
      origin: process.env.CORS_ORIGIN!,
    },
    documentation: {
      enabled: process.env.ENABLE_API_DOCS === 'true',
      path: process.env.API_DOCS_PATH || '/api-docs',
      title: process.env.API_TITLE || 'CRM Customer Management API',
      version: process.env.API_VERSION || '1.0.0',
      description: process.env.API_DESCRIPTION || 'RESTful API for customer account management',
    },
  };
}

export const config = loadConfiguration();
