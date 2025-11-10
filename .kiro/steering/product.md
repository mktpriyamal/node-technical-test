## Product Overview

This is a full-stack Customer Relationship Management (CRM) prototype application focused on demonstrating complete CRUD operations for customer accounts. The system is a thin, working prototype designed as a single-page application with no authentication or user roles.

## Core Functionality

The application provides five primary operations:
- Create new customer accounts with validation
- View a list of all customer accounts
- View individual customer details
- Update existing customer information
- Delete customer accounts with confirmation

## Customer Data Model

Each customer account contains:
- Account ID (auto-generated UUID)
- First Name (required)
- Last Name (required)
- Email (required, unique)
- Phone Number (optional)
- Address, City, State, Country (optional)
- Date Created (auto-generated timestamp)

## Key Constraints

- Email addresses must be unique across all customers
- All forms require client-side and server-side validation
- Deletion operations require user confirmation
- The UI must display loading states and error messages
- No authentication or authorization system is implemented
