const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const User = require('../Models/user');

exports.generateMfa = async (req, res) => {
  const secret = speakeasy.generateSecret({ name: 'B2BWarehouses' });
  const user = await User.findByIdAndUpdate(req.user._id, {
    mfaSecret: secret.base32,
    isMfaEnabled: true,
  });

  qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
    res.json({ qrCode: data_url, secret: secret.base32 });
  });
};

exports.verifyMfa = (req, res) => {
  const { token } = req.body;
  const verified = speakeasy.totp.verify({
    secret: req.user.mfaSecret,
    encoding: 'base32',
    token
  });

  if (verified) {
    res.json({ verified: true });
  } else {
    res.status(401).json({ message: "Invalid MFA token" });
  }
};
