-- Initialize CRM Database
-- This script runs when the PostgreSQL container starts for the first time

-- Create database if it doesn't exist (handled by POSTGRES_DB env var)
-- The database is automatically created by the postgres image

-- Grant permissions to the user (handled by POSTGRES_USER env var)
-- Permissions are automatically granted by the postgres image

-- You can add any additional initialization SQL here
-- For example, creating additional schemas, functions, or seed data

-- Example: Create a schema for future extensions
-- CREATE SCHEMA IF NOT EXISTS extensions;

-- Example: Enable UUID extension if needed
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- The Prisma migrations will handle table creation
-- This file is mainly for any database-level setup that needs to happen before Prisma runs