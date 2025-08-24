# MERN Stack Application - Admin Dashboard

A complete MERN stack application for managing agents and distributing CSV/Excel lists among them.

## Features

- **Admin Authentication**: Secure login system with JWT tokens
- **Agent Management**: Create, read, update, and delete agents
- **File Upload**: Support for CSV, XLSX, and XLS files
- **Automatic Distribution**: Lists are automatically distributed among active agents
- **Dashboard**: Overview of statistics and recent activity
- **Responsive Design**: Modern UI built with Next.js and Tailwind CSS

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Multer** - File upload handling
- **CSV-Parser** - CSV file processing
- **XLSX** - Excel file processing

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **React Hook Form** - Form handling
- **Axios** - HTTP client
- **Lucide React** - Icons

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd mern-stack-app
```

### 2. Install backend dependencies
```bash
npm install
```

### 3. Install frontend dependencies
```bash
cd client
npm install
cd ..
```

### 4. Environment Configuration
Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb://localhost:27017/mern_stack_app
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
NODE_ENV=development
```

**Note**: Replace `your_super_secret_jwt_key_here` with a strong, unique secret key.

### 5. Start MongoDB
Make sure MongoDB is running on your system. If using a local installation:
```bash
mongod
```

## Running the Application

### Development Mode

1. **Start the backend server** (from root directory):
```bash
npm run dev
```

2. **Start the frontend** (in a new terminal, from root directory):
```bash
npm run client
```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Production Mode

1. **Build the frontend**:
```bash
npm run build
```

2. **Start the production server**:
```bash
npm start
```

## Initial Setup

### 1. Create Admin User
The application includes an automatic setup endpoint. After starting the server, make a POST request to:
```
POST http://localhost:5000/api/auth/setup
```

This creates a default admin user with credentials:
- **Email**: admin@example.com
- **Password**: admin123

### 2. Login
Use the default credentials to log in to the admin dashboard.

## File Upload Requirements

### Supported Formats
- CSV (.csv)
- Excel (.xlsx, .xls)

### Required Columns
- **FirstName** (required) - Text
- **Phone** (required) - Number
- **Notes** (optional) - Text

### File Size Limit
- Maximum: 5MB

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/setup` - Create initial admin user

### Agents
- `GET /api/agents` - Get all agents
- `POST /api/agents` - Create new agent
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent
- `GET /api/agents/:id` - Get agent by ID

### Lists
- `POST /api/lists/upload` - Upload and distribute file
- `GET /api/lists` - Get all distributed lists
- `GET /api/lists/agent/:agentId` - Get lists by agent
- `GET /api/lists/file/:fileName` - Get lists by file

## Project Structure

```
mern-stack-app/
├── client/                 # Frontend (Next.js)
│   ├── app/               # App router pages
│   ├── components/        # Reusable components
│   ├── contexts/          # React contexts
│   ├── lib/               # Utility functions
│   └── package.json
├── models/                 # MongoDB models
├── routes/                 # API routes
├── middleware/             # Custom middleware
├── uploads/                # File upload directory
├── server.js              # Main server file
├── package.json           # Backend dependencies
└── README.md
```

## Usage Workflow

1. **Login** with admin credentials
2. **Add Agents** through the agents management page
3. **Upload Files** (CSV/Excel) with contact lists
4. **View Distribution** of lists among agents
5. **Export Data** as needed

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- File type and size validation
- Protected API routes

## Error Handling

- Comprehensive error messages
- User-friendly notifications
- Form validation
- File upload error handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.

## Demo Credentials

- **Email**: admin@example.com
- **Password**: admin123

**Important**: Change these credentials after first login in production environments.
