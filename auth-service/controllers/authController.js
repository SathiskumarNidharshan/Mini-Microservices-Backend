const User = require('../models/User');
const Company = require('../models/Company');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production';

class AuthController {
  async register(req, res) {
    try {
      const { email, password, company_name, role } = req.body;

      // Validation
      if (!email || !password || !company_name) {
        return res.status(400).json({
          error: 'Missing required fields',
          message: 'Email, password, and company_name are required'
        });
      }

      // Check if user already exists
      User.findByEmail(email, async (err, existingUser) => {
        if (err) {
          return res.status(500).json({
            error: 'Database error',
            message: 'Failed to check existing user'
          });
        }

        if (existingUser) {
          return res.status(409).json({
            error: 'User already exists',
            message: 'A user with this email already exists'
          });
        }

        // Create company first
        Company.create(company_name, (err, company) => {
          if (err) {
            return res.status(500).json({
              error: 'Database error',
              message: 'Failed to create company'
            });
          }

          // Create user
          User.create({
            email,
            password,
            company_id: company.id,
            role: role || 'user'
          }, (err, user) => {
            if (err) {
              return res.status(500).json({
                error: 'Database error',
                message: 'Failed to create user'
              });
            }

            // Generate JWT token
            const token = jwt.sign(
              {
                user_id: user.id,
                company_id: user.company_id,
                role: user.role
              },
              JWT_SECRET,
              { expiresIn: '24h' }
            );

            res.status(201).json({
              message: 'User registered successfully',
              token,
              user: {
                id: user.id,
                email: user.email,
                company_id: user.company_id,
                role: user.role
              }
            });
          });
        });
      });
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({
          error: 'Missing required fields',
          message: 'Email and password are required'
        });
      }

      // Find user by email
      User.findByEmail(email, (err, user) => {
        if (err) {
          return res.status(500).json({
            error: 'Database error',
            message: 'Failed to authenticate user'
          });
        }

        if (!user) {
          return res.status(401).json({
            error: 'Authentication failed',
            message: 'Invalid email or password'
          });
        }

        // Compare password
        User.comparePassword(password, user.password, (err, isMatch) => {
          if (err) {
            return res.status(500).json({
              error: 'Authentication error',
              message: 'Failed to verify password'
            });
          }

          if (!isMatch) {
            return res.status(401).json({
              error: 'Authentication failed',
              message: 'Invalid email or password'
            });
          }

          // Generate JWT token
          const token = jwt.sign(
            {
              user_id: user.id,
              company_id: user.company_id,
              role: user.role
            },
            JWT_SECRET,
            { expiresIn: '24h' }
          );

          res.json({
            message: 'Login successful',
            token,
            user: {
              id: user.id,
              email: user.email,
              company_id: user.company_id,
              role: user.role
            }
          });
        });
      });
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }
}

module.exports = new AuthController();
