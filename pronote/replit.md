# Pronote - School Management System

## Overview

Pronote is a comprehensive school management system (Environment Numérique de Travail - ENT) designed for educational institutions. The application serves multiple user roles including students, parents, teachers, and administrative staff. It provides functionality for managing schedules, homework assignments, grades, attendance, and school-wide communications.

The system is built as a full-stack JavaScript application with a React frontend and Express backend, using SQLite for data persistence and JWT for authentication.

## User Preferences

Preferred communication style: Simple, everyday language.

## Demo Accounts

The application comes pre-configured with the following demo accounts:

- **Admin:** username=`admin`, password=`admin123`
- **Vie Scolaire:** username=`viescolaire`, password=`viescolaire123`
- **Professeur:** username=`prof.dupont`, password=`prof123`
- **Parent:** username=`parent.bernard`, password=`parent123`
- **Élève:** username=`eleve.bernard`, password=`eleve123`

## Role-Based Permissions

### Admin
- Full access to all system features
- Can manage users, classes, subjects, and rooms
- View all statistics and reports

### Vie Scolaire (School Life)
- **CAN:** Manage student absences and tardiness, view student lists
- **CANNOT:** Modify class schedules, create classes, modify rooms, create user accounts

### Professeur (Teacher)
- Enter grades and homework assignments
- View student lists and class information
- Communicate with students and parents

### Parent
- View their children's grades, absences, and schedules
- **Security:** Parents can only access data for their own children (enforced by parent_id validation)

### Élève (Student)
- View personal grades, absences, homework, and schedule
- Cannot access other students' information

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 19.2.0 with React Router DOM for client-side routing
- Vite as the build tool and development server
- Modern CSS with gradient backgrounds and responsive design

**Design Decisions:**
- Single Page Application (SPA) architecture for seamless navigation
- Component-based UI structure following React best practices
- Client runs on port 5000 with proxy configuration to backend API

**Rationale:** React with Vite provides fast development cycles and optimal production builds. The SPA approach delivers a native app-like experience suitable for educational environments where users frequently navigate between different sections.

### Backend Architecture

**Technology Stack:**
- Express.js 5.1.0 for REST API server
- Better-sqlite3 for database operations
- JWT (jsonwebtoken) for authentication
- Bcrypt for password hashing
- CORS enabled for cross-origin requests

**Design Decisions:**
- RESTful API design with `/api` prefix
- Middleware-based authentication using JWT tokens
- Synchronous SQLite database for simplicity and portability
- Server runs on port 3000

**Rationale:** Express provides a minimal, flexible framework suitable for educational applications. SQLite offers zero-configuration deployment with file-based storage, making it ideal for institutional environments. JWT authentication is stateless and scalable across multiple sessions.

**Authentication Flow:**
1. User submits credentials via `/api/login`
2. Server validates against hashed passwords in database
3. JWT token issued containing user id, username, role, and name
4. Subsequent requests include token in Authorization header
5. authMiddleware validates token and attaches user data to request

### Data Storage

**Database:** SQLite (better-sqlite3)

**Schema Design:**

The database follows a relational model with the following core entities:

- **users:** Stores authentication credentials and user profiles with role-based access (student, parent, teacher, admin)
- **classes:** Academic class definitions with grade level and school year
- **matieres:** Subject/course definitions with unique codes and coefficients
- **salles:** Classroom/room inventory with building and capacity information
- **emploi_temps:** Schedule entries linking classes, subjects, teachers, and rooms with time slots

**Design Decisions:**
- Integer primary keys with auto-increment
- Foreign key relationships for data integrity
- UNIQUE constraints on usernames, class names, subject codes, and room names
- Timestamps for user creation tracking
- Text-based time storage for simplicity

**Rationale:** Relational structure allows complex queries across schedules, users, and assignments. SQLite's embedded nature eliminates separate database server requirements, reducing deployment complexity for schools.

### Development Workflow

**Concurrent Development:**
- Custom start.js script launches both frontend and backend simultaneously
- 2-second delay ensures backend initializes before frontend requests
- Unified `npm run dev` command for developer convenience

**Build Process:**
- Vite handles frontend bundling and optimization
- No transpilation needed for backend (modern Node.js)

## External Dependencies

### Core Runtime Dependencies

**Authentication & Security:**
- `jsonwebtoken` (9.0.2): JWT token generation and verification
- `bcrypt` (6.0.0): Password hashing with salt rounds

**Database:**
- `better-sqlite3` (12.4.1): Synchronous SQLite3 bindings for Node.js

**Backend Framework:**
- `express` (5.1.0): Web application framework and API server
- `cors` (2.8.5): Cross-Origin Resource Sharing middleware
- `dotenv` (17.2.3): Environment variable management

**Frontend Framework:**
- `react` (19.2.0): UI component library
- `react-dom` (19.2.0): React rendering for web
- `react-router-dom` (7.9.4): Client-side routing

**Build Tools:**
- `vite` (7.1.12): Frontend build tool and dev server
- `@vitejs/plugin-react` (5.1.0): React plugin for Vite

**Development:**
- `@types/node` (22.13.11): TypeScript definitions for Node.js APIs

### Service Architecture

**No External APIs or Cloud Services:**
- Fully self-contained application
- No third-party authentication providers
- No external database services
- No cloud storage dependencies

**Rationale:** Self-hosted architecture gives educational institutions full control over sensitive student data and ensures compliance with data privacy regulations. Eliminates recurring costs and external service dependencies.