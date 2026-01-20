# Mini Microservices Backend

Backend Developer Intern Technical Assignment - Endless Raven (Pvt) Ltd

## Overview

This project implements a microservices architecture with three independent services:
- **Auth Service** - User and company management with JWT authentication
- **Product Service** - Product and stock management with audit logging
- **API Gateway** - Single entry point for all client requests

## Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       │ HTTP Requests
       │
┌──────▼──────────────────┐
│     API Gateway         │
│     (Port 3000)         │
└──────┬──────────────────┘
       │
       ├─────────────┬─────────────┐
       │             │             │
┌──────▼──────┐ ┌───▼──────────┐  │
│ Auth Service│ │Product Service│  │
│ (Port 3001) │ │ (Port 3002)   │  │
└──────┬──────┘ └───┬──────────┘  │
       │            │             │
┌──────▼──────┐ ┌───▼──────────┐  │
│  auth.db    │ │ product.db   │  │
└─────────────┘ └──────────────┘  │
```

### Key Architecture Principles

1. **Service Isolation**: Each service runs independently
2. **Database Ownership**: Each service has its own database (SQLite)
3. **No Database Sharing**: Cross-service DB access is strictly prohibited
4. **Inter-Service Communication**: REST APIs only
5. **Configuration Management**: Environment variables only (no hardcoding)

## Technology Stack

- **Runtime**: Node.js (JavaScript)
- **Framework**: Express.js
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcrypt
- **Database**: SQLite3
- **API Communication**: REST APIs
- **Configuration**: Environment variables

## Project Structure

```
.
├── auth-service/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── authController.js
│   ├── models/
│   │   ├── User.js
│   │   └── Company.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── product-service/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── productController.js
│   │   └── stockController.js
│   ├── models/
│   │   ├── Product.js
│   │   └── StockLog.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   └── productRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── api-gateway/
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── proxyMiddleware.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
├── Dockerfile.auth
├── Dockerfile.product
├── Dockerfile.gateway
├── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- Docker and Docker Compose (optional, for containerized deployment)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd TASK
   ```

2. **Install dependencies for all services**
   ```bash
   npm run install:all
   ```
   
   Or install individually:
   ```bash
   cd auth-service && npm install
   cd ../product-service && npm install
   cd ../api-gateway && npm install
   ```

3. **Configure environment variables**

   Create `.env` files in each service directory based on `.env.example`:
   
   **auth-service/.env**
   ```env
   PORT=3001
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   DB_PATH=./auth.db
   ```
   
   **product-service/.env**
   ```env
   PORT=3002
   DB_PATH=./product.db
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   ```
   
   **Note**: The `JWT_SECRET` must be the same in `auth-service`, `product-service`, and `api-gateway` for JWT validation to work correctly.
   
   **api-gateway/.env**
   ```env
   PORT=3000
   AUTH_SERVICE_URL=http://localhost:3001
   PRODUCT_SERVICE_URL=http://localhost:3002
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   ```
   
   **Important**: Use the same `JWT_SECRET` in auth-service and api-gateway.

### Running the Services

#### Option 1: Run all services concurrently (recommended for development)
```bash
npm run start:all
```

#### Option 2: Run services individually in separate terminals

**Terminal 1 - Auth Service:**
```bash
cd auth-service
npm start
```

**Terminal 2 - Product Service:**
```bash
cd product-service
npm start
```

**Terminal 3 - API Gateway:**
```bash
cd api-gateway
npm start
```

#### Option 3: Docker Compose (recommended for production)
```bash
docker-compose up
```

## API Endpoints

All endpoints are accessed through the API Gateway at `http://localhost:3000`

### Authentication Endpoints

#### POST /auth/register
Register a new user and company.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "company_name": "My Company",
  "role": "user" // optional, defaults to "user"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "company_id": 1,
    "role": "user"
  }
}
```

#### POST /auth/login
Login and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "company_id": 1,
    "role": "user"
  }
}
```

### Product Endpoints

All product endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

#### POST /products
Create a new product.

**Request Body:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "stock_quantity": 100
}
```

**Response:**
```json
{
  "message": "Product created successfully",
  "product": {
    "id": 1,
    "name": "Product Name",
    "description": "Product description",
    "price": 99.99,
    "stock_quantity": 100,
    "company_id": 1,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

#### GET /products
Get all products for the authenticated user's company.

**Response:**
```json
{
  "message": "Products retrieved successfully",
  "products": [
    {
      "id": 1,
      "name": "Product Name",
      "description": "Product description",
      "price": 99.99,
      "stock_quantity": 100,
      "company_id": 1,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

#### POST /stock/update
Update product stock quantity.

**Request Body:**
```json
{
  "product_id": 1,
  "quantity_change": 10  // Positive to increase, negative to decrease
}
```

**Response:**
```json
{
  "message": "Stock updated successfully",
  "product": {
    "id": 1,
    "name": "Product Name",
    "stock_quantity": 110,
    ...
  },
  "stock_change": {
    "previous_quantity": 100,
    "new_quantity": 110,
    "change_amount": 10,
    "change_type": "increase"
  }
}
```

**Business Rules:**
- Stock values must never go negative
- All stock changes are logged in the audit log
- Negative `quantity_change` decreases stock
- Positive `quantity_change` increases stock

### Health Check Endpoints

- `GET /health` - API Gateway health check
- `GET http://localhost:3001/health` - Auth Service health check
- `GET http://localhost:3002/health` - Product Service health check

## Database Schema

### Auth Service Database (auth.db)

**companies table:**
- `id` (INTEGER PRIMARY KEY)
- `name` (TEXT NOT NULL)
- `created_at` (DATETIME)

**users table:**
- `id` (INTEGER PRIMARY KEY)
- `email` (TEXT UNIQUE NOT NULL)
- `password` (TEXT NOT NULL) - bcrypt hashed
- `company_id` (INTEGER NOT NULL)
- `role` (TEXT DEFAULT 'user')
- `created_at` (DATETIME)

### Product Service Database (product.db)

**products table:**
- `id` (INTEGER PRIMARY KEY)
- `name` (TEXT NOT NULL)
- `description` (TEXT)
- `price` (REAL NOT NULL)
- `stock_quantity` (INTEGER DEFAULT 0)
- `company_id` (INTEGER NOT NULL)
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

**stock_logs table:**
- `id` (INTEGER PRIMARY KEY)
- `product_id` (INTEGER NOT NULL)
- `previous_quantity` (INTEGER NOT NULL)
- `new_quantity` (INTEGER NOT NULL)
- `change_amount` (INTEGER NOT NULL)
- `change_type` (TEXT NOT NULL) - 'increase' or 'decrease'
- `user_id` (INTEGER)
- `company_id` (INTEGER NOT NULL)
- `created_at` (DATETIME)

## Security Features

1. **JWT Authentication**: All protected routes require valid JWT tokens
2. **Password Hashing**: Passwords are hashed using bcrypt (10 rounds)
3. **Company Isolation**: Users can only access products from their own company
4. **Input Validation**: All endpoints validate required fields
5. **Error Handling**: Clean error messages without exposing internal details

## Business Logic

### Stock Management Rules

1. **Non-negative Stock**: Stock quantity cannot go below 0
2. **Audit Logging**: Every stock change is recorded in `stock_logs` table
3. **Company Isolation**: Stock operations are scoped to the user's company

## Testing the API

### Example: Complete Flow

1. **Register a new user:**
   ```bash
   curl -X POST http://localhost:3000/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123",
       "company_name": "Test Company"
     }'
   ```

2. **Login:**
   ```bash
   curl -X POST http://localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123"
     }'
   ```
   
   Save the token from the response.

3. **Create a product:**
   ```bash
   curl -X POST http://localhost:3000/products \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <your-token>" \
     -d '{
       "name": "Test Product",
       "description": "A test product",
       "price": 29.99,
       "stock_quantity": 50
     }'
   ```

4. **Get all products:**
   ```bash
   curl -X GET http://localhost:3000/products \
     -H "Authorization: Bearer <your-token>"
   ```

5. **Update stock:**
   ```bash
   curl -X POST http://localhost:3000/stock/update \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <your-token>" \
     -d '{
       "product_id": 1,
       "quantity_change": -10
     }'
   ```

## Docker Deployment

### Build and Run with Docker Compose

```bash
docker-compose up --build
```

This will start all three services with proper networking and environment configuration.

### Individual Docker Containers

Build images:
```bash
docker build -f Dockerfile.auth -t auth-service .
docker build -f Dockerfile.product -t product-service .
docker build -f Dockerfile.gateway -t api-gateway .
```

Run containers:
```bash
docker run -p 3001:3001 --env-file auth-service/.env auth-service
docker run -p 3002:3002 --env-file product-service/.env product-service
docker run -p 3000:3000 --env-file api-gateway/.env api-gateway
```

## Design Decisions

1. **SQLite for Simplicity**: Chosen for easy setup and portability. Can be easily replaced with PostgreSQL/MySQL in production.

2. **JWT in Gateway**: JWT validation happens in the API Gateway to centralize authentication logic.

3. **Service Isolation**: Each service is completely independent, allowing for horizontal scaling.

4. **Error Handling**: Gateway sanitizes error responses to avoid exposing internal service details.

5. **Audit Logging**: Stock changes are logged for compliance and debugging purposes.

## Future Enhancements

- [ ] Add pagination for product listings
- [ ] Implement search functionality
- [ ] Add request logging middleware
- [ ] Implement rate limiting
- [ ] Add unit and integration tests
- [ ] Set up CI/CD pipeline
- [ ] Add API versioning
- [ ] Implement caching layer

## License

This project is created for the Backend Developer Intern Technical Assignment at Endless Raven (Pvt) Ltd.

## Author

Created as part of the technical assessment process.
