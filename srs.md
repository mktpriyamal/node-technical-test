**1. Summary of Functional & Non-Functional Requirements**

  * [cite\_start]**Functional Requirements:** The core requirement is to build a full-stack Customer Relationship Management (CRM) application [cite: 3] [cite\_start]that supports complete CRUD (Create, Read, Update, Delete) operations for customer accounts[cite: 4, 17]. This includes:
      * [cite\_start]Creating new customer accounts[cite: 11, 18].
      * [cite\_start]Reading/displaying a list of all customer accounts[cite: 10, 19].
      * [cite\_start]Reading the details of an individual customer account[cite: 19].
      * [cite\_start]Updating existing customer accounts[cite: 12, 20].
      * [cite\_start]Deleting customer accounts[cite: 13, 21].
  * **Non-Functional Requirements:**
      * [cite\_start]**Architecture:** Must follow clean architecture principles with a clear separation of concerns (data access, business logic, presentation)[cite: 15, 91, 118]. [cite\_start]This includes a **Repository pattern** for data access [cite: 39] [cite\_start]and a **Service layer** for business logic[cite: 40].
      * [cite\_start]**Backend:** Must use Node.js with TypeScript[cite: 36].
      * [cite\_start]**Database:** Must use **PostgreSQL**[cite: 14, 38, 54]. [cite\_start]Requires database migrations [cite: 55][cite\_start], connection pooling [cite: 57][cite\_start], and an index on the `email` field[cite: 56].
      * [cite\_start]**Frontend:** Must be a responsive single-page application (SPA) [cite: 46] [cite\_start]using a modern framework (React, Vue, Svelte, or Blazor)[cite: 45].
      * [cite\_start]**UI/UX:** Must include form validation [cite: 51][cite\_start], loading states, error handling [cite: 52][cite\_start], and a confirmation step for deletion[cite: 50].
      * [cite\_start]**Code Quality:** Code must be clean, readable, well-documented, and type-safe[cite: 86, 88].
      * [cite\_start]**API:** Must follow RESTful design principles[cite: 89].
      * [cite\_start]**Configuration:** Must use environment variables (`.env` file)[cite: 43].
      * [cite\_start]**Testing:** Requires unit tests (Vitest) for the service layer, repository, and API handlers [cite: 59-62] [cite\_start]and end-to-end (E2E) tests (Playwright) for CRUD workflows [cite: 63-64].
      * [cite\_start]**DevOps:** Must include a `README.md` with full setup and run instructions [cite: 92, 101-106].

**2. Modules, Entities, and Relationships**

  * **Module:** The system consists of a single primary module: **Customer Account Management**.
  * [cite\_start]**Entity:** Only one entity is defined: **`CustomerAccount`**[cite: 23].
  * **Relationships:** The document does not specify any relationships between `CustomerAccount` and other entities. The scope is limited to a single-entity model.

**3. User Roles, Permissions, and Workflows**

  * [cite\_start]**User Roles & Permissions:** The requirements document **does not specify any user roles, authentication (login), or permission system** [cite: 1-148]. [cite\_start]The application is described as a "thin... prototype" [cite: 3] [cite\_start]focused purely on CRUD operations[cite: 4].
  * **Workflows:** The only defined workflow is the **Customer CRUD Workflow**:
    1.  User views a list of all customers.
    2.  User can initiate "Create," "Update," or "Delete" actions.
    3.  **Create:** User fills a form, which is validated and submitted to create a new record.
    4.  [cite\_start]**Update:** User edits an existing record (inline or in a modal)[cite: 49], which is validated and submitted.
    5.  [cite\_start]**Delete:** User clicks a delete button and confirms the action via a prompt[cite: 50].

-----

### **Software Requirements Specification (SRS): CRM Prototype**

#### 1\. Introduction

  * [cite\_start]**1.1 Purpose:** The purpose of this document is to define the requirements for a "thin, full-stack CRM application"[cite: 3]. [cite\_start]The system will serve as a working prototype to manage customer accounts, focusing on demonstrating full CRUD (Create, Read, Update, Delete) functionality[cite: 4].
  * [cite\_start]**1.2 Scope:** The system will provide a web-based interface to list, add, edit, and delete customer accounts[cite: 17]. [cite\_start]The backend will consist of a Node.js/TypeScript API [cite: 36] [cite\_start]implementing clean architecture [cite: 15][cite\_start], and the data will be stored in a PostgreSQL database[cite: 38].
  * **1.3 Audience:** This document is intended for developers, testers, and project evaluators involved in the technical test.

#### 2\. System Overview

[cite\_start]The system is a Single-Page Application (SPA)[cite: 46]. It consists of:

  * [cite\_start]A **Frontend** (React, Vue, Svelte, or Blazor) [cite: 45] providing the user interface.
  * [cite\_start]A **Backend API** (Node.js/TypeScript) [cite: 36] serving data and handling business logic.
  * [cite\_start]A **PostgreSQL Database** [cite: 54] for data persistence.

The architecture must feature a clear separation of concerns, specifically:

  * **Presentation Layer** (Frontend)
  * **API/Controller Layer** (Backend request handlers)
  * [cite\_start]**Service Layer** (Business logic and validation) [cite: 40]
  * [cite\_start]**Repository Layer** (Data access abstraction) [cite: 39]
  * **Data Layer** (Database)

#### 3\. Functional Requirements

##### 3.1 Module: Customer Account Management

  * [cite\_start]**FR-3.1.1 (Create):** The system shall allow the user to create a new customer account[cite: 11, 18].
      * [cite\_start]**FR-3.1.1.1:** The create form must validate that `First Name`, `Last Name`, and `Email` are provided[cite: 25, 26, 27, 51].
      * [cite\_start]**FR-3.1.1.2:** The system must validate that the `Email` is unique within the database[cite: 27, 87].
  * [cite\_start]**FR-3.1.2 (Read List):** The system shall display a list of all customer accounts[cite: 10, 19].
      * [cite\_start]**FR-3.1.2.1:** The list should be presented in a table or card layout[cite: 47].
  * [cite\_start]**FR-3.1.3 (Read Individual):** The system shall allow a user to read the full details of an individual customer account [cite: 19] (e.g., for populating an edit form).
  * [cite\_start]**FR-3.1.4 (Update):** The system shall allow a user to update the details of an existing customer account[cite: 12, 20].
      * [cite\_start]**FR-3.1.4.1:** The update functionality can be provided via a modal or inline editing[cite: 49].
      * [cite\_start]**FR-3.1.4.2:** Form validation must apply to updated fields (e.g., cannot clear a required field)[cite: 51].
  * [cite\_start]**FR-3.1.5 (Delete):** The system shall allow a user to delete a customer account[cite: 13, 21].
      * [cite\_start]**FR-3.1.5.1:** The system **must** require user confirmation before deleting the account[cite: 50].

#### 4\. Data Model

The system will use a single entity, `CustomerAccount`.

  * [cite\_start]**Entity:** `CustomerAccount` [cite: 23]

  * **Fields:**

    1.  [cite\_start]`Account ID`: Primary Key (Auto-generated UUID or serial) [cite: 24]
    2.  [cite\_start]`First Name`: String (Required) [cite: 25]
    3.  [cite\_start]`Last Name`: String (Required) [cite: 26]
    4.  [cite\_start]`Email`: String (Required, Unique) [cite: 27]
    5.  [cite\_start]`Phone Number`: String (Optional) [cite: 28]
    6.  [cite\_start]`Address`: String (Optional) [cite: 29]
    7.  [cite\_start]`City`: String (Optional) [cite: 30]
    8.  [cite\_start]`State`: String (Optional) [cite: 31]
    9.  [cite\_start]`Country`: String (Optional) [cite: 32]
    10. [cite\_start]`Date Created`: Timestamp (Auto-generated) [cite: 33]

  * **ER Diagram (Mermaid Format):**

<!-- end list -->

```mermaid
erDiagram
    CustomerAccount {
        string account_id PK "UUID or Serial"
        string first_name "Required"
        string last_name "Required"
        string email "Required, Unique"
        string phone_number "Optional"
        string address "Optional"
        string city "Optional"
        string state "Optional"
        string country "Optional"
        timestamp date_created "Auto-generated"
    }
```

#### 5\. User Interface (UI) Expectations

  * [cite\_start]**UI-5.1 (General):** The interface must be a responsive, single-page application[cite: 46].
  * [cite\_start]**UI-5.2 (Main View):** The main view will display all customer accounts in a table or card layout[cite: 47]. [cite\_start]This view must provide access to "Add New Account" [cite: 48][cite\_start], "Edit" [cite: 49][cite\_start], and "Delete" [cite: 50] functionalities.
  * [cite\_start]**UI-5.3 (Forms):** All forms (create/edit) must implement client-side validation for required fields[cite: 51].
  * [cite\_start]**UI-5.4 (Feedback):** The UI must display loading states (e.g., spinners) during data fetching or submission [cite: 52] [cite\_start]and provide clear error messages for validation failures or API errors[cite: 52, 87].
  * [cite\_start]**UI-5.5 (Deletion):** Deletion of an account must trigger a confirmation modal or prompt[cite: 50].

#### 6\. Non-Functional Requirements (NFRs)

  * [cite\_start]**NFR-6.1 (Architecture):** The backend must implement a clean architecture separating API controllers, a **Service layer** (for business logic) [cite: 40][cite\_start], and a **Repository pattern** (for data access)[cite: 39]. [cite\_start]Modular architecture or dependency injection is required[cite: 41].
  * [cite\_start]**NFR-6.2 (Backend Tech):** Must use **Node.js** with **TypeScript**[cite: 36].
  * [cite\_start]**NFR-6.3 (Database Tech):** Must use **PostgreSQL**[cite: 38, 54].
  * **NFR-6.4 (Database Ops):**
      * [cite\_start]Database schema changes must be managed via a migration tool (e.g., Prisma, Knex.js)[cite: 55].
      * [cite\_start]A database index must be created on the `email` field[cite: 56].
      * [cite\_start]The application must use connection pooling for database access[cite: 57].
  * [cite\_start]**NFR-6.5 (Configuration):** All configuration (e.g., database connection strings, ports) must be managed via environment variables (`.env` file)[cite: 43].
  * [cite\_start]**NFR-6.6 (Error Handling):** The system must gracefully handle errors, including validation failures, duplicate email submissions, and database connection errors[cite: 42, 87].
  * [cite\_start]**NFR-6.7 (API):** The API must adhere to RESTful design principles[cite: 89].
  * **NFR-6.8 (Testing):**
      * [cite\_start]**Unit Tests:** Must be written using **Vitest** for the service layer, repository layer, and API handlers [cite: 59-62].
      * [cite\_start]**E2E Tests:** Must be written using **Playwright** to cover the full CRUD workflow, form validation, and error paths [cite: 63-66].
  * [cite\_start]**NFR-6.9 (Code Quality):** Code must be clean, readable, well-documented [cite: 86][cite\_start], and fully type-safe[cite: 88].

#### 7\. Roles & Permissions

[cite\_start]As per the analysis of the source document [cite: 1-148], no user roles, authentication, or permission levels are specified. [cite\_start]The system is a prototype [cite: 3] accessible by a single (implied) user who has full access to all CRUD functions.

-----

### **Proposed Architecture and Plan**

This proposal adheres to your specified stack (React/Node) while ensuring all requirements from the PDF (PostgreSQL, Repository Pattern, etc.) are met.

**1. Recommended Tech Stack**

  * [cite\_start]**Backend:** **Node.js** [cite: 36][cite\_start], **Express** (as the web server), **TypeScript** [cite: 36]
  * [cite\_start]**Frontend:** **React**[cite: 45], **TypeScript**, **TailwindCSS**
  * [cite\_start]**Database:** **PostgreSQL** [cite: 38, 54]
  * **ORM & Migrations:** **Prisma**. [cite\_start](This is the strongest choice as it provides an excellent TypeScript-safe data access layer that *is* the repository, manages migrations [cite: 55][cite\_start], and handles connection pooling [cite: 57] out of the box).
  * [cite\_start]**Testing:** **Vitest** (Unit) [cite: 59][cite\_start], **Playwright** (E2E) [cite: 63]
  * **Validation:** `zod` (for robust validation in both the backend and frontend).

**2. System Architecture Diagram**

[cite\_start]This diagram illustrates the clean architecture and separation of concerns required[cite: 15].

```mermaid
graph TD
    subgraph User Browser
        F[Frontend: React + TypeScript]
    end

    subgraph Backend API (Node.js/Express)
        A[API Layer (Controllers)]
        S[Service Layer (Business Logic/Validation)]
        R[Repository Layer (Prisma Client)]
    end

    subgraph Database
        DB[(PostgreSQL)]
    end

    F -- REST API Call --> A
    A -- Uses --> S
    S -- Uses --> R
    R -- Queries --> DB
    DB -- Returns Data --> R
    R -- Returns Data --> S
    S -- Returns Data --> A
    A -- HTTP Response --> F
```

**3. Sequence Diagrams (Main Workflows)**

  * [cite\_start]**Workflow: Create New Customer** [cite: 11]

<!-- end list -->

```mermaid
sequenceDiagram
    participant F as Frontend (React)
    participant A as API Layer (Express)
    participant S as Service Layer
    participant R as Repository (Prisma)
    participant DB as PostgreSQL DB

    F->>A: POST /api/customers (body: {firstName, ...})
    A->>S: createCustomer({firstName, ...})
    S->>S: Validate data (e.g., check required fields)
    S->>R: findByEmail(email)
    R->>DB: SELECT * FROM "CustomerAccount" WHERE email = ?
    DB-->>R: (null)
    R-->>S: (null)
    S->>R: create({firstName, ...})
    R->>DB: INSERT INTO "CustomerAccount" (...) VALUES (...)
    DB-->>R: (New Customer Record)
    R-->>S: (New Customer Record)
    S-->>A: (New Customer Record)
    A-->>F: 201 Created (New Customer Record)
```

  * [cite\_start]**Workflow: Get All Customers** [cite: 10]

<!-- end list -->

```mermaid
sequenceDiagram
    participant F as Frontend (React)
    participant A as API Layer (Express)
    participant S as Service Layer
    participant R as Repository (Prisma)
    participant DB as PostgreSQL DB

    F->>A: GET /api/customers
    A->>S: getAllCustomers()
    S->>R: findAll()
    R->>DB: SELECT * FROM "CustomerAccount"
    DB-->>R: (List of Customers)
    R-->>S: (List of Customers)
    S-->>A: (List of Customers)
    A-->>F: 200 OK (List of Customers)
```

**4. [cite\_start]High-Level API Endpoint List** [cite: 89]

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/customers` | [cite\_start]Creates a new customer account[cite: 18]. |
| `GET` | `/api/customers` | [cite\_start]Retrieves a list of all customer accounts[cite: 19]. |
| `GET` | `/api/customers/:id` | [cite\_start]Retrieves a single customer account by its ID[cite: 19]. |
| `PUT` | `/api/customers/:id` | [cite\_start]Updates an existing customer account[cite: 20]. |
| `DELETE` | `/api/customers/:id` | [cite\_start]Deletes a customer account[cite: 21]. |

**5. Frontend Component & Routing Plan**

  * **Routing (using `react-router-dom`):**

      * `/`: Redirects to `/customers`.
      * [cite\_start]`/customers`: Renders `CustomerListPage` (displays the main customer table)[cite: 47].
      * [cite\_start]*(Note: Create and Edit can be handled by modals within `CustomerListPage` to satisfy the "modal or inline" requirement[cite: 49], simplifying routing.)*

  * **Component Structure:**

      * `src/pages/`
          * `CustomerListPage.tsx`: Main page. Manages state for customers, loading, and errors. Renders the table and modals.
      * `src/components/`
          * `layout/`:
              * `Layout.tsx`: Main application shell (e.g., header, content area).
          * `customer/`:
              * [cite\_start]`CustomerTable.tsx`: Displays all customers[cite: 47].
              * `CustomerTableRow.tsx`: A single row in the table, with "Edit" and "Delete" buttons.
              * `CustomerForm.tsx`: A reusable form for creating and editing a customer. [cite\_start]Handles its own validation state[cite: 51].
              * [cite\_start]`SaveCustomerModal.tsx`: Hosts the `CustomerForm` for create/edit operations[cite: 49].
              * [cite\_start]`DeleteConfirmModal.tsx`: Asks "Are you sure?"[cite: 50].
          * `ui/`:
              * `Button.tsx`: Reusable button.
              * `Modal.tsx`: Base modal component.
              * `Input.tsx`: Form input with validation state.
              * [cite\_start]`LoadingSpinner.tsx`: For loading states[cite: 52].
              * [cite\_start]`ErrorMessage.tsx`: For displaying errors[cite: 52].