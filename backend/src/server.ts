import express, { Router } from 'express';
import cors from 'cors';
import path from 'path';
import { CustomerRepository } from './repositories/customerRepository';
import { CustomerService } from './services/customerService';
import { CustomerController } from './api/controllers/customerController';
import { errorHandler } from './middleware/errorHandler';
import { documentationMiddleware } from './middleware/documentation';
import { config } from './config/environment';
import { initializeDatabaseConnection, closeDatabaseConnection } from './config/database';

// Validate environment variables and load configuration
console.log('Validating environment configuration...');
console.log(`Environment: ${config.server.nodeEnv}`);
console.log(`Port: ${config.server.port}`);
console.log(`CORS Origin: ${config.cors.origin}`);
console.log(`Database URL: ${config.database.url.replace(/:[^:@]+@/, ':****@')}`); // Hide password in logs

const app = express();

// Initialize database connection
console.log('Initializing database connection...');
const prisma = initializeDatabaseConnection();
console.log('Database connection initialized successfully');

// Initialize dependencies
const customerRepository = new CustomerRepository(prisma);
const customerService = new CustomerService(customerRepository);
const customerController = new CustomerController(customerService);

// Middleware
app.use(cors({ origin: config.cors.origin }));
app.use(express.json());

// Setup API documentation (before routes)
documentationMiddleware.setupSwaggerDocs(app);

// Health check endpoint
app.get('/health', (_req, res) => {
  const documentationStatus = documentationMiddleware.getDocumentationStatus();
  res.json({ 
    status: 'ok', 
    message: 'CRM Backend API is running',
    documentation: documentationStatus
  });
});

// Customer routes
const customerRouter = Router();
customerRouter.post('/', customerController.createCustomer);
customerRouter.get('/', customerController.getAllCustomers);
customerRouter.get('/:id', customerController.getCustomerById);
customerRouter.put('/:id', customerController.updateCustomer);
customerRouter.delete('/:id', customerController.deleteCustomer);

app.use('/api/customers', customerRouter);

// Serve static files in production
if (config.server.nodeEnv === 'production') {
  const frontendPath = path.join(__dirname, '../../frontend/dist');
  console.log(`Serving static files from: ${frontendPath}`);
  
  // Serve static assets
  app.use(express.static(frontendPath));
  
  // Handle client-side routing - serve index.html for all non-API routes
  app.get('*', (_req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown handler
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT signal. Shutting down gracefully...');
  await closeDatabaseConnection();
  console.log('Database connection closed');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nReceived SIGTERM signal. Shutting down gracefully...');
  await closeDatabaseConnection();
  console.log('Database connection closed');
  process.exit(0);
});

// Start server
app.listen(config.server.port, () => {
  console.log(`\n✓ Server is running on port ${config.server.port}`);
  console.log(`✓ Environment: ${config.server.nodeEnv}`);
  console.log(`✓ CORS enabled for: ${config.cors.origin}`);
  console.log(`✓ API available at: http://localhost:${config.server.port}/api`);
});
