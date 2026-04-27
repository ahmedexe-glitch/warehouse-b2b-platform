module.exports = (requiredRole) => {
  return (req, res, next) => {
    console.log('Checking user role...');
    console.log('User:', req.user);
    console.log('Required Role:', requiredRole);

      if (!req.user || req.user.role !== requiredRole) {
          return res.status(403).json({ message: 'Access Denied' });
      }
      next();
  };
};