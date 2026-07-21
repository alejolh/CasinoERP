# Auth and database plan

## Environment variables
Create a `.env` file using `.env.example` as the template.

## Database choice
For the production-ready architecture, PostgreSQL is the right choice.
For local development, the backend now falls back to SQLite automatically so the app can run without a database server.

## Login module
The login module currently supports:
- login with username and password
- JWT generation
- role-based authorization
- protected routes
- session persistence in the frontend

## Registration flow
The registration flow is scaffolded and can be extended to:
- create users with role assignment
- validate email and password strength
- hash passwords securely
- write audit trail events

## Data persistence
To ensure data survives, the system should use:
- PostgreSQL in production
- backups and retention policies
- migrations instead of manual schema edits
- environment-based configuration
