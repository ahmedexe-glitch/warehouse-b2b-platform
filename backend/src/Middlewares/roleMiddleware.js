// backend/src/Middlewares/roleMiddleware.js
module.exports = (allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.role;

    if (!userRole) {
      return res.status(401).json({ message: "Unauthorized: No user role found" });
    }

    const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (!rolesArray.includes(userRole)) {
      console.log("Access denied →", { userRole, allowedRoles });
      return res.status(403).json({ message: "Access denied: Insufficient permissions" });
    }

    next();
  };
};
