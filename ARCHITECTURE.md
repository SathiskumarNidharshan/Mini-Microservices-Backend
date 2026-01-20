# Architecture Documentation

## System Architecture Overview

This document provides a detailed overview of the Mini Microservices Backend architecture, design decisions, and implementation details.

## Architecture Pattern

The system follows a **microservices architecture** with three independent services:

1. **Auth Service** - Handles authentication and user/company management
2. **Product Service** - Manages products and stock operations
3. **API Gateway** - Single entry point for all client requests

## Service Communication

### Communication Pattern
- **Synchronous REST APIs**: All inter-service communication uses HTTP REST APIs
- **No Direct Database Access**: Services cannot access each other's databases
- **Service Discovery**: Services are discovered via environment variables

### Request Flow

```
Client Request
    ↓
API Gateway (Port 3000)
    ↓
    ├─→ Auth Service (Port 3001) - for /auth/* routes
    └─→ Product Service (Port 3002) - for /products/* and /stock/* routes
```

## Service Details

### 1. Auth Service

**Responsibilities:**
- User registration
- User authentication (login)
- Company creation
- JWT token generation

**Database:**
- SQLite database (`auth.db`)
- Tables: `users`, `companies`

**Key Features:**
- Password hashing with bcrypt (10 rounds)
- JWT token generation with user_id, company_id, and role
- Email uniqueness validation
- Automatic company creation on user registration

**Endpoints:**
- `POST /auth/register` - Register new user and company
- `POST /auth/login` - Authenticate user and return JWT

### 2. Product Service

**Responsibilities:**
- Product CRUD operations
- Stock quantity management
- Stock audit logging
- Company-scoped data access

**Database:**
- SQLite database (`product.db`)
- Tables: `products`, `stock_logs`

**Key Features:**
- Company-based product isolation
- Stock validation (non-negative constraint)
- Complete audit trail for all stock changes
- JWT authentication middleware

**Endpoints:**
- `POST /products` - Create product (requires auth)
- `GET /products` - List products for company (requires auth)
- `POST /products/stock/update` - Update stock (requires auth)

**Business Rules:**
1. Stock cannot go negative
2. All stock changes must be logged
3. Users can only access products from their company

### 3. API Gateway

**Responsibilities:**
- Route requests to appropriate services
- JWT token validation for protected routes
- Error handling and response sanitization
- Service health monitoring

**Key Features:**
- Request proxying using `http-proxy-middleware`
- JWT validation before forwarding to Product Service
- Error sanitization to hide internal service details
- Health check endpoints

**Routing Rules:**
- `/auth/*` → Auth Service (no auth required)
- `/products/*` → Product Service (auth required)
- `/stock/*` → Product Service (auth required)

## Authentication & Authorization

### JWT Token Structure

```json
{
  "user_id": 1,
  "company_id": 1,
  "role": "user",
  "iat": 1234567890,
  "exp": 1234654290
}
```

### Authentication Flow

1. User registers/logs in through Auth Service
2. Auth Service returns JWT token
3. Client includes token in `Authorization: Bearer <token>` header
4. API Gateway validates token for protected routes
5. Token payload is attached to request and forwarded to services

### Authorization

- **Company Isolation**: Users can only access resources from their own company
- **Role-based**: JWT includes role field (currently supports 'user' role)
- **Service-level**: Product Service validates company_id from JWT

## Database Design

### Auth Service Schema

**companies**
```sql
CREATE TABLE companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**users**
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,  -- bcrypt hashed
  company_id INTEGER NOT NULL,
  role TEXT DEFAULT 'user',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id)
);
```

### Product Service Schema

**products**
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  stock_quantity INTEGER DEFAULT 0,
  company_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**stock_logs**
```sql
CREATE TABLE stock_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  change_amount INTEGER NOT NULL,
  change_type TEXT NOT NULL,  -- 'increase' or 'decrease'
  user_id INTEGER,
  company_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

## Error Handling Strategy

### Error Response Format

```json
{
  "error": "Error Type",
  "message": "Human-readable error message",
  "service": "service-name"  // Optional, for debugging
}
```

### Error Handling Levels

1. **Service Level**: Services handle validation and business logic errors
2. **Gateway Level**: Gateway sanitizes errors to avoid exposing internal details
3. **Proxy Level**: Proxy middleware handles connection errors

### Common Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (access denied)
- `404` - Not Found (resource doesn't exist)
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error
- `503` - Service Unavailable (service down)

## Security Considerations

### Implemented Security Measures

1. **Password Security**
   - bcrypt hashing with 10 salt rounds
   - Passwords never stored in plain text

2. **JWT Security**
   - Secret key stored in environment variables
   - Token expiration (24 hours)
   - Token validation on every protected request

3. **Input Validation**
   - Required field validation
   - Type checking
   - Business rule validation (e.g., non-negative stock)

4. **Company Isolation**
   - Users can only access their company's data
   - Company ID validated from JWT token

5. **Error Sanitization**
   - Internal errors not exposed to clients
   - Generic error messages for service failures

### Security Best Practices

- Environment variables for sensitive configuration
- No hardcoded secrets
- SQL injection prevention (parameterized queries)
- CORS enabled for cross-origin requests

## Scalability Considerations

### Current Architecture Limitations

1. **SQLite**: Not suitable for high-concurrency scenarios
2. **Single Instance**: No built-in horizontal scaling
3. **Synchronous Communication**: Can create bottlenecks

### Scalability Improvements

1. **Database Migration**
   - Replace SQLite with PostgreSQL/MySQL
   - Add connection pooling
   - Implement read replicas

2. **Service Scaling**
   - Container orchestration (Kubernetes)
   - Load balancing
   - Service mesh (Istio)

3. **Caching**
   - Redis for session management
   - Cache frequently accessed products
   - Cache JWT validation results

4. **Async Communication**
   - Message queue (RabbitMQ/Kafka) for stock updates
   - Event-driven architecture

## Monitoring & Observability

### Current Implementation

- Health check endpoints (`/health`)
- Console logging for errors
- Stock audit logs

### Recommended Enhancements

1. **Logging**
   - Structured logging (Winston/Pino)
   - Log aggregation (ELK stack)
   - Request/response logging

2. **Metrics**
   - Response time tracking
   - Error rate monitoring
   - Request count metrics

3. **Tracing**
   - Distributed tracing (Jaeger/Zipkin)
   - Request ID propagation

## Deployment Architecture

### Development
- Services run on localhost with different ports
- SQLite databases stored locally
- Environment variables in `.env` files

### Production (Docker)
- Each service in separate container
- Docker Compose for orchestration
- Volume mounts for database persistence
- Environment variables via Docker Compose

## Design Decisions

### Why SQLite?
- Easy setup and portability
- No external dependencies
- Suitable for development and small-scale deployments
- Can be easily replaced with PostgreSQL/MySQL

### Why Express.js?
- Mature and widely used
- Large ecosystem
- Easy to understand and maintain
- Good performance for REST APIs

### Why JWT?
- Stateless authentication
- Scalable across multiple services
- Standard and widely supported
- Contains user context (user_id, company_id, role)

### Why API Gateway Pattern?
- Single entry point simplifies client integration
- Centralized authentication
- Request routing and load balancing
- Error handling and response transformation

## Future Enhancements

1. **API Versioning**: Add versioning support (`/v1/products`)
2. **Rate Limiting**: Prevent abuse with rate limiting
3. **Pagination**: Add pagination for product listings
4. **Search**: Implement product search functionality
5. **Webhooks**: Add webhook support for stock updates
6. **GraphQL**: Consider GraphQL API for flexible queries
7. **Testing**: Add comprehensive unit and integration tests
8. **CI/CD**: Set up automated testing and deployment

## Conclusion

This architecture provides a solid foundation for a microservices-based backend system. It follows best practices for service isolation, security, and maintainability while remaining simple enough for an intern-level assignment.
