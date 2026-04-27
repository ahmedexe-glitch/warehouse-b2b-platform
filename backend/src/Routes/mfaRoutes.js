// src/routes/mfaRoutes.js
const express = require('express');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');

const router = express.Router();
const userSecrets = {};

router.get('/setup-mfa', (req, res) => {
  const secret = speakeasy.generateSecret({ length: 20 });
  userSecrets[req.user.id] = secret.base32;

  qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
    res.send(`<img src="${data_url}"><p>Scan this with Google Authenticator.</p>`);
  });
});

router.post('/verify-mfa', express.json(), (req, res) => {
  const { token } = req.body;
  const secret = userSecrets[req.user.id];
  const verified = speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token
  });

  if (verified) {
    req.session.mfa = true;
    res.send('MFA verified');
  } else {
    res.status(400).send('Invalid token');
  }
});

module.exports = router;
