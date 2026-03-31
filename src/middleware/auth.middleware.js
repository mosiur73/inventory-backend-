const jwt = require("jsonwebtoken");
const User = require("../modules/auth/auth.model");

const secret = process.env.JWT_SECRET;

/**
 * Auth middleware with optional role-based access control
 * Usage:
 *   auth()             → any logged-in user
 *   auth("admin")      → admin only
 *   auth("admin", "manager") → admin or manager
 */
const auth = (...roles) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      // Check if Authorization header exists
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: No token provided",
        });
      }

      const token = authHeader.split(" ")[1];

      // Verify JWT token
      let decoded;
      try {
        decoded = jwt.verify(token, secret);
      } catch (error) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Invalid or expired token",
        });
      }

      // Check if user still exists in DB
      const user = await User.findOne({ email: decoded.email });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: User not found",
        });
      }

      // Attach decoded user to request
      req.user = decoded;

      // Check role-based access
      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You do not have permission",
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  };
};

module.exports = auth;
