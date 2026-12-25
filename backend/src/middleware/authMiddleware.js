const jwt = require("jsonwebtoken");

// =====================================================
// PROTECT ROUTE
// =====================================================

const protect = (req, res, next) => {
  try {
    // 1. Check JWT_SECRET
    if (!process.env.JWT_SECRET) {
      console.error("❌ JWT_SECRET is missing in .env file!");
      return res.status(500).json({
        success: false,
        message: "Server configuration error: JWT_SECRET missing.",
      });
    }

    // 2. Get Authorization Header
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // 3. Extract & clean token (removes accidental quotes/spaces)
    let token = authHeader.split(" ")[1];
    if (token) {
      token = token.replace(/^"|"$/g, "").trim();
    }

    if (!token || token === "null" || token === "undefined") {
      console.error("❌ Missing or empty token received:", token);
      return res.status(401).json({
        success: false,
        message: "Authentication token missing. Please login again.",
      });
    }

    // 4. Verify Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Extract User ID safely
    const userId = decoded.userId || decoded.id || decoded._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token payload.",
      });
    }

    // 6. Attach User to Request (compatible with userId, id, and _id)
    req.user = {
      userId,
      id: userId,
      _id: userId,
      role: decoded.role,
    };

    console.log("✅ Authenticated User:", req.user);

    next();
  } catch (error) {
    console.error("Authentication Error ❌:", error.name, "-", error.message);

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please login again.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
      error: error.message,
    });
  }
};

// =====================================================
// AUTHORIZE ROLE
// =====================================================

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const userRole = (req.user.role || "").toLowerCase();
    const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());

    if (!normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You do not have permission.",
      });
    }

    next();
  };
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  protect,
  authorize,
};
