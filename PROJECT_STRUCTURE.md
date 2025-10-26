# Project Structure

```
DataTests/
├── README.md                    # Main documentation
├── QUICKSTART.md               # Quick start guide
├── EXAMPLES.md                 # Usage examples
├── PROJECT_STRUCTURE.md        # This file
├── requirements.txt            # Python dependencies
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
├── setup.sh                   # Automated setup script
├── run_backend.sh             # Backend start script
├── run_frontend.sh            # Frontend start script
│
├── backend/                   # Backend application
│   ├── main.py               # FastAPI application entry point
│   │
│   ├── core/                 # Core functionality
│   │   ├── config.py        # Configuration management
│   │   ├── database.py      # Database connection
│   │   ├── security.py      # Password hashing, JWT tokens
│   │   └── auth.py          # Authentication dependencies
│   │
│   ├── models/              # SQLAlchemy models
│   │   ├── __init__.py
│   │   ├── user.py         # User model
│   │   └── test.py         # Test, TestExecution, TestResult models
│   │
│   ├── schemas/             # Pydantic schemas (API contracts)
│   │   ├── user.py         # User schemas, Token
│   │   └── test.py         # Test schemas, Dashboard KPIs
│   │
│   ├── routers/             # API endpoints
│   │   ├── auth.py         # Login, register
│   │   ├── users.py        # User management
│   │   ├── tests.py        # Test CRUD, approve/reject, execute
│   │   └── dashboard.py    # Dashboard KPIs, recent executions
│   │
│   ├── services/            # Business logic
│   │   ├── test_executor.py    # Execute tests, evaluate conditions
│   │   ├── trigger_service.py  # Execute triggers (SQL, email, webhook)
│   │   └── scheduler.py        # APScheduler integration
│   │
│   └── utils/               # Utility functions (empty for now)
│
└── frontend/                # React frontend
    ├── package.json        # Node.js dependencies
    ├── vite.config.js      # Vite configuration
    ├── index.html          # HTML template
    │
    └── src/
        ├── main.jsx        # React entry point
        ├── App.jsx         # Main app component with routing
        │
        ├── context/        # React context
        │   └── AuthContext.jsx    # Authentication state management
        │
        ├── services/       # API client
        │   └── api.js      # Axios API calls
        │
        ├── pages/          # Page components
        │   ├── Login.jsx          # Login page
        │   ├── Dashboard.jsx      # Dashboard with KPIs
        │   ├── TestList.jsx       # List of tests
        │   └── TestForm.jsx       # Create/edit test
        │
        ├── components/     # Reusable components
        │   ├── Layout.jsx         # App layout with navbar
        │   └── RecentExecutions.jsx  # Recent executions table
        │
        └── types/          # TypeScript types (if needed)
```

## Key Files Explained

### Backend

**`backend/main.py`**
- FastAPI application setup
- CORS middleware
- Router registration
- Startup/shutdown events (scheduler)

**`backend/core/`**
- `config.py`: Environment variables and settings
- `database.py`: SQLAlchemy engine and session
- `security.py`: Password hashing, JWT token creation
- `auth.py`: Authentication dependencies (get_current_user, get_current_admin_user)

**`backend/models/`**
- `user.py`: User model with admin flag
- `test.py`: Test model with scheduling, conditions, triggers
  - TestExecution: Individual test run results
  - TestResult: Aggregated statistics

**`backend/services/`**
- `test_executor.py`: Executes SQL queries, evaluates conditions
- `trigger_service.py`: Handles email, SQL, webhook triggers
- `scheduler.py`: APScheduler background task scheduler

**`backend/routers/`**
- RESTful API endpoints
- Request validation with Pydantic
- Permission checking

### Frontend

**`frontend/src/App.jsx`**
- React Router setup
- Theme configuration
- Authentication provider

**`frontend/src/context/AuthContext.jsx`**
- Global authentication state
- Login/logout functions
- User information

**`frontend/src/pages/`**
- Dashboard: KPI visualizations with Recharts
- TestList: Browse and manage tests
- TestForm: Create new tests

**`frontend/src/services/api.js`**
- Axios configuration
- API endpoint functions
- JWT token handling

## Data Flow

### Test Creation Flow
```
User (Frontend)
  → POST /api/tests (Router)
  → Create Test (Database)
  → Status: PENDING
  → Wait for Admin Approval
```

### Test Approval Flow
```
Admin (Frontend)
  → POST /api/tests/{id}/approve (Router)
  → Update Status: APPROVED
  → Scheduler.schedule_test()
  → Background job scheduled
```

### Test Execution Flow
```
Scheduler (or Manual Trigger)
  → TestExecutor.execute_test()
  → Connect to TARGET_DB
  → Execute SQL Query
  → Evaluate Condition
  → TriggerService.execute_triggers()
  → Save TestExecution
```

### Dashboard Flow
```
Dashboard (Frontend)
  → GET /api/dashboard/kpis
  → Aggregate TestExecutions
  → Calculate success rates
  → Render charts
```

## Database Schema

```
users
├── id (PK)
├── username (unique)
├── email (unique)
├── hashed_password
├── is_admin
└── is_active

tests
├── id (PK)
├── name
├── description
├── sql_query
├── condition_type
├── condition_value
├── schedule_enabled
├── schedule_config (JSON)
├── trigger_on_success (JSON)
├── trigger_on_failure (JSON)
├── status (pending/approved/rejected/archived)
├── created_by (FK → users)
└── approved_by (FK → users)

test_executions
├── id (PK)
├── test_id (FK → tests)
├── executed_at
├── execution_time_ms
├── status (success/failed/error)
├── condition_met
├── row_count
├── result_data (JSON)
└── triggers_executed (JSON)

test_results (aggregated stats)
├── id (PK)
├── date
├── total_executions
├── successful_executions
├── failed_executions
└── error_executions
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login (returns JWT)

### Users
- `GET /api/users/me` - Get current user
- `GET /api/users/` - List users (admin)

### Tests
- `GET /api/tests/` - List tests
- `POST /api/tests/` - Create test
- `GET /api/tests/{id}` - Get test details
- `PUT /api/tests/{id}` - Update test
- `POST /api/tests/{id}/approve` - Approve (admin)
- `POST /api/tests/{id}/reject` - Reject (admin)
- `POST /api/tests/{id}/archive` - Archive (admin)
- `DELETE /api/tests/{id}` - Delete (admin)
- `POST /api/tests/{id}/execute` - Execute test
- `GET /api/tests/{id}/executions` - Get execution history

### Dashboard
- `GET /api/dashboard/kpis` - Get KPI metrics
- `GET /api/dashboard/recent-executions` - Recent executions

## Technology Details

### Backend Stack
- **FastAPI**: Web framework
- **SQLAlchemy**: ORM
- **Alembic**: Database migrations (optional)
- **APScheduler**: Background task scheduling
- **python-jose**: JWT tokens
- **passlib**: Password hashing
- **pydantic**: Data validation
- **aiosmtplib**: Async email sending

### Frontend Stack
- **React 18**: UI framework
- **React Router**: Navigation
- **Material-UI**: Component library
- **Recharts**: Chart library
- **Axios**: HTTP client
- **Vite**: Build tool
- **date-fns**: Date formatting

## Configuration Files

**`.env`** - Environment variables
- Database URLs
- Secret keys
- SMTP configuration
- Application settings

**`frontend/vite.config.js`** - Vite configuration
- Dev server settings
- API proxy configuration

**`frontend/package.json`** - Frontend dependencies
- React and related packages
- Build scripts

**`requirements.txt`** - Backend dependencies
- Python packages

## Development Workflow

1. **Setup**: Run `./setup.sh`
2. **Backend**: Run `./run_backend.sh`
3. **Frontend**: Run `./run_frontend.sh`
4. **Develop**: Make changes, hot reload active
5. **Test**: Use Postman/curl or frontend UI
6. **Deploy**: Build frontend, run backend with gunicorn

## Testing Strategy

### Unit Tests (Future)
- Test individual functions
- Mock database connections
- Pytest framework

### Integration Tests (Future)
- Test API endpoints
- Use test database
- FastAPI TestClient

### Frontend Tests (Future)
- Component tests with React Testing Library
- E2E tests with Playwright

## Deployment Architecture

```
[Users] → [Nginx] → [Frontend (Static)] → [Backend API]
                                              ↓
                                          [Database]
                                              ↓
                                          [Target DB]
```

### Production Considerations
- Use PostgreSQL/MySQL (not SQLite)
- Run backend with gunicorn
- Serve frontend as static files
- Set up HTTPS with SSL certificates
- Use environment-specific .env files
- Implement logging and monitoring
- Set up database backups
- Configure rate limiting
- Implement health checks

## Extension Points

### Adding New Condition Types
Edit: `backend/models/test.py` (ConditionType enum)
      `backend/services/test_executor.py` (_evaluate_condition method)

### Adding New Trigger Types
Edit: `backend/models/test.py` (TriggerType enum)
      `backend/services/trigger_service.py` (execute_triggers method)

### Adding New API Endpoints
Create: New router file in `backend/routers/`
Register: In `backend/main.py`

### Adding New Frontend Pages
Create: Component in `frontend/src/pages/`
Add route: In `frontend/src/App.jsx`
