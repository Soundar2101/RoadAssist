import jwt from "jsonwebtoken";

export function authCustomer(req, res, next) {
  return verifyRole(req, res, next, ["customer"]);
}

export function authMechanic(req, res, next) {
  return verifyRole(req, res, next, ["mechanic"]);
}

export function authAdmin(req, res, next) {
  return verifyRole(req, res, next, ["admin"]);
}

export function authAny(req, res, next) {
  return verifyRole(req, res, next, ["customer", "mechanic", "admin"]);
}

function verifyRole(req, res, next, allowed) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!allowed.includes(decoded.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
