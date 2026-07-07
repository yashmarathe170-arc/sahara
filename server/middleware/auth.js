// middleware/auth.js
// JWT authentication middleware for protecting routes

const jwt = require('jsonwebtoken');

/**
 * Verifies the JWT token from the Authorization header.
 * Attaches req.userId to the request on success.
 * Returns 401 if token is missing or invalid.
 */
const authMiddleware = (req, res, next) => {
  try {
    // Extract the Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // Get the token part after "Bearer "
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Token is missing.',
      });
    }

    // Verify the token using the JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the userId from the decoded payload to the request
    req.userId = decoded.userId;

    next();
  } catch (error) {
    // Token verification failed (expired, invalid signature, etc.)
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    });
  }
};

module.exports = authMiddleware;
