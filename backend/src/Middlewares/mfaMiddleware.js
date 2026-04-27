export function requireMFA(req, res, next) {
    if (req.session.mfa) {
      return next();
    }
    res.status(401).send('MFA required.');
  }