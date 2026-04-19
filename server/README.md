# University Clearance Management System - Backend

This is the backend API for the University Clearance Management System. It provides RESTful endpoints for managing user authentication, clearance requests, office management, and reporting.

## Features

- **Authentication**: Role-based login system (Student, Staff, Registrar, Admin)
- **User Management**: CRUD operations for users with role-based permissions
- **Clearance Management**: Complete clearance workflow with step-by-step approval process
- **Office Management**: Dynamic office configuration and staff assignment
- **Reporting**: Comprehensive statistics and performance reports
- **Security**: JWT authentication, password hashing, input validation

## Tech Stack

- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **express-validator** for input validation
- **helmet** for security headers
- **cors** for cross-origin requests

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile
- `POST /api/auth/logout` - User logout

### Users (Admin only)
- `GET /api/users` - Get all users with pagination
- `POST /api/users` - Create new user
- `GET /api/users/:userId` - Get user by ID
- `PUT /api/users/:userId` - Update user
- `DELETE /api/users/:userId` - Soft delete user

### Clearance
- `POST /api/clearance/request` - Create clearance request (Students only)
- `GET /api/clearance/my-requests` - Get student's clearance requests
- `GET /api/clearance/pending` - Get pending requests for office staff
- `PATCH /api/clearance/:clearanceId/steps/:stepId` - Approve/reject clearance step
- `GET /api/clearance/:clearanceId/document` - Generate final clearance document

### Offices (Admin only)
- `GET /api/offices` - Get all offices
- `POST /api/offices` - Create new office
- `GET /api/offices/:officeId` - Get office by ID
- `PUT /api/offices/:officeId` - Update office
- `DELETE /api/offices/:officeId` - Deactivate office
- `POST /api/offices/reorder` - Reorder offices

### Reports
- `GET /api/reports/statistics` - Get clearance statistics
- `GET /api/reports/clearances` - Get detailed clearance report
- `GET /api/reports/office-performance` - Get office performance report
- `GET /api/reports/my-history` - Get student clearance history
- `GET /api/reports/export` - Export report data

### Health Check
- `GET /api/health` - API health check

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['student', 'staff', 'registrar', 'admin'],
  studentId: String (unique, for students),
  department: String,
  assignedOffice: ObjectId (for staff),
  isActive: Boolean
}
```

### Office Model
```javascript
{
  name: String,
  assignedStaff: ObjectId (ref: User),
  status: ['active', 'inactive'],
  order: Number (unique),
  description: String
}
```

### Clearance Model
```javascript
{
  student: ObjectId (ref: User),
  requestDate: Date,
  reason: ['graduation', 'withdrawal', 'transfer', 'other'],
  otherReason: String,
  steps: [{
    office: ObjectId (ref: Office),
    status: ['pending', 'approved', 'rejected'],
    remarks: String,
    processedBy: ObjectId (ref: User),
    processedDate: Date,
    rejectionReason: String
  }],
  overallStatus: ['in_progress', 'completed', 'cancelled'],
  completedDate: Date,
  finalDocumentGenerated: Boolean
}
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (if not already done)
   ```bash
   cd "Clearance Management System/server"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/clearance_management
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/clearance_management`

5. **Run the server**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

### Database Initialization

The server will automatically create the necessary collections when it first connects to MongoDB. However, you'll need to:

1. **Create an admin user** through the API or directly in MongoDB
2. **Set up offices** through the admin panel
3. **Create staff accounts** and assign them to offices

### Example Admin User Creation

You can create the first admin user directly in MongoDB:

```javascript
// Connect to MongoDB
use clearance_management

// Create admin user
db.users.insertOne({
  name: "Admin User",
  email: "admin@ju.edu.et",
  password: "$2a$12$hashed_password_here", // Hash this password
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Or use the API after setting up a temporary admin user.

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Input Validation**: Comprehensive validation using express-validator
- **CORS Protection**: Configured for specific frontend domains
- **Security Headers**: Helmet.js for additional security
- **Role-based Access Control**: Different permissions for different user roles

## Error Handling

The API uses consistent error response format:

```javascript
{
  success: false,
  message: "Error description",
  errors: [] // Validation errors (if applicable)
}
```

## Development

### Running Tests
```bash
npm test
```

### API Documentation
Use Postman or similar tool to test the API endpoints. Import the following environment variables:

- `baseUrl`: http://localhost:5000
- `token`: JWT token obtained from login

### Logging
The server uses Morgan for HTTP request logging. Logs are displayed in the console.

## Production Deployment

1. **Set environment variables** for production:
   ```env
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=mongodb://your-production-db/clearance_management
   JWT_SECRET=strong_production_secret
   ```

2. **Install PM2** for process management:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "clearance-api"
   ```

3. **Set up reverse proxy** (nginx/Apache) if needed

4. **Configure SSL** for HTTPS

## API Response Format

All successful responses follow this format:

```javascript
{
  success: true,
  message: "Success message",
  data: {} // Response data
}
```

## Support

For issues and questions, please contact the development team or create an issue in the project repository.
