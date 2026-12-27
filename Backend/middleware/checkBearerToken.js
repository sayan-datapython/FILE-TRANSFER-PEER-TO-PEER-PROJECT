export const checkBearerToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check if header exists and starts with "Bearer "
  if (!authHeader || !authHeader.startsWith("Bearer")) {
    return res.status(401).json({ message: "Access denied. Bearer token missing." });
  }

  // Get the token part after "Bearer "
  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({ message: "Access denied. Token is empty." });
  }

  // Save token on req and allow access
  req.token = token;
  next();
};