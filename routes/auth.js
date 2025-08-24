const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const mongoose = require('mongoose'); // Added for MongoDB connection check

const router = express.Router();

// Mock user for development (when MongoDB is not available)
const mockUser = {
  id: 'mock-user-id',
  email: 'admin@example.com',
  password: 'admin123',
  role: 'admin'
};

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Login route with fallback
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // If MongoDB is not connected, use mock authentication
    if (!isMongoConnected()) {
      // Check default admin user
      if (email === mockUser.email && password === mockUser.password) {
        const token = jwt.sign(
          { userId: mockUser.id, role: mockUser.role },
          process.env.JWT_SECRET || 'fallback_jwt_secret',
          { expiresIn: '24h' }
        );

        return res.json({
          token,
          user: {
            id: mockUser.id,
            email: mockUser.email,
            role: mockUser.role
          }
        });
      }
      
      // Check mock users created during signup
      if (global.mockUsers) {
        console.log('🔍 Checking mock users for login:', { email });
        console.log('📊 Available mock users:', global.mockUsers.map(u => ({ email: u.email, fullName: u.fullName })));
        
        const newUser = global.mockUsers.find(u => u.email === email && u.password === password);
        if (newUser) {
          console.log('✅ Mock user login successful:', { email, fullName: newUser.fullName });
          const token = jwt.sign(
            { userId: newUser.id, role: newUser.role },
            process.env.JWT_SECRET || 'fallback_jwt_secret',
            { expiresIn: '24h' }
          );

          return res.json({
            token,
            user: {
              id: newUser.id,
              email: newUser.email,
              role: newUser.role
            }
          });
        } else {
          console.log('❌ Mock user not found or password mismatch');
        }
      } else {
        console.log('📝 No mock users available');
      }
      
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // MongoDB is connected, use real authentication
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'fallback_jwt_secret',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    
    // If it's a MongoDB error, try mock authentication as fallback
    if (error.name === 'MongooseError' || error.name === 'MongoError') {
      const { email, password } = req.body;
      if (email === mockUser.email && password === mockUser.password) {
        const token = jwt.sign(
          { userId: mockUser.id, role: mockUser.role },
          process.env.JWT_SECRET || 'fallback_jwt_secret',
          { expiresIn: '24h' }
        );

        return res.json({
          token,
          user: {
            id: mockUser.id,
            email: mockUser.email,
            role: mockUser.role
          }
        });
      }
    }
    
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user with fallback
router.get('/me', auth, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      // Return mock user data
      return res.json({
        id: mockUser.id,
        email: mockUser.email,
        role: mockUser.role
      });
    }

    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    
    // If it's a MongoDB error, return mock user data
    if (error.name === 'MongooseError' || error.name === 'MongoError') {
      return res.json({
        id: mockUser.id,
        email: mockUser.email,
        role: mockUser.role
      });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all stored users (for debugging)
router.get('/users', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const mockUsers = global.mockUsers || [];
      const allUsers = [
        {
          id: mockUser.id,
          email: mockUser.email,
          fullName: 'Admin User',
          role: mockUser.role,
          type: 'default'
        },
        ...mockUsers.map(u => ({
          ...u,
          type: 'mock'
        }))
      ];
      
      return res.json({
        message: 'Users retrieved successfully',
        totalUsers: allUsers.length,
        users: allUsers
      });
    }

    const users = await User.find().select('-password');
    res.json({
      message: 'Users retrieved successfully',
      totalUsers: users.length,
      users: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create initial admin user (for development)
router.post('/setup', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({ message: 'Mock admin user available: admin@example.com / admin123' });
    }

    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) {
      return res.status(400).json({ message: 'Admin user already exists' });
    }

    const adminUser = new User({
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });

    await adminUser.save();
    res.json({ message: 'Admin user created successfully' });
  } catch (error) {
    console.error('Setup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Signup route for new users
router.post('/signup', [
  body('fullName').isLength({ min: 2 }).withMessage('Full name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullName, email, password } = req.body;

    // If MongoDB is not connected, create mock user
    if (!isMongoConnected()) {
      // For development, create a mock user
      const mockNewUser = {
        id: `mock-user-${Date.now()}`,
        email: email,
        password: password,
        fullName: fullName,
        role: 'user'
      };

      // Store mock user in memory (this will be lost on server restart)
      if (!global.mockUsers) global.mockUsers = [];
      global.mockUsers.push(mockNewUser);
      
      // Debug logging
      console.log('✅ Mock user created:', { email, fullName });
      console.log('📊 Total mock users:', global.mockUsers.length);
      console.log('👥 All mock users:', global.mockUsers.map(u => ({ email: u.email, fullName: u.fullName })));

      return res.json({
        message: 'User created successfully',
        user: {
          id: mockNewUser.id,
          email: mockNewUser.email,
          fullName: mockNewUser.fullName,
          role: mockNewUser.role
        }
      });
    }

    // MongoDB is connected, create real user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const newUser = new User({
      email,
      password,
      fullName,
      role: 'user'
    });

    await newUser.save();
    
    res.json({
      message: 'User created successfully',
      user: {
        id: newUser._id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
