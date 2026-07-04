# Development Guidelines

## Code Standards

### Python (FastAPI)
- Use type hints for all functions
- Follow PEP 8 style guide
- Write docstrings for functions and classes
- Log important operations
- Use async/await for I/O operations

### JavaScript (Node.js & React)
- Use ES6+ features
- Follow Airbnb style guide
- Write JSDoc comments
- Use meaningful variable names
- Handle errors gracefully

### SQL
- Use lowercase keywords
- Add comments for complex queries
- Create indexes for frequently queried columns
- Use parameterized queries to prevent SQL injection

## Branching Strategy

- `main` - Production ready code
- `develop` - Integration branch
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `docs/*` - Documentation

## Commit Messages

Format:
```
[TYPE] Brief description

Detailed explanation if needed
```

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation
- style: Code style
- refactor: Code restructuring
- test: Tests
- chore: Maintenance

Example:
```
feat: Add skill gap analysis

- Implement skill comparison logic
- Add missing skills detection
- Generate learning time estimates
```

## Testing

### Backend APIs
```bash
# Run all tests
npm test

# Run specific test file
npm test -- test/user.test.js

# With coverage
npm run test:coverage
```

### ML Service
```bash
# Run tests
pytest tests/

# With coverage
pytest --cov=app tests/
```

### Frontend
```bash
# Run tests
npm test

# With coverage
npm run test:coverage
```

## Performance Checklist

- ✓ Database queries optimized
- ✓ Indexes created on foreign keys and commonly searched fields
- ✓ Connection pooling enabled
- ✓ Caching implemented where appropriate
- ✓ Frontend lazy loading enabled
- ✓ API responses compressed with gzip
- ✓ No N+1 queries

## Security Checklist

- ✓ Input validation on all endpoints
- ✓ SQL injection prevention (parameterized queries)
- ✓ XSS prevention (input sanitization)
- ✓ CSRF tokens on state-changing operations
- ✓ JWT token validation
- ✓ Rate limiting configured
- ✓ CORS properly configured
- ✓ Passwords hashed (bcrypt)
- ✓ Sensitive data not logged

## Deployment Checklist

- ✓ Environment variables configured
- ✓ Database migrations run
- ✓ Tests passing
- ✓ Build without errors
- ✓ Health checks configured
- ✓ Logging configured
- ✓ Monitoring alerts set up
- ✓ Backup strategy implemented

## Resources

- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
