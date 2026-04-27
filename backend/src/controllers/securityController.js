// backend/src/controllers/securityController.js
const User = require('../Models/user');
const SecurityLog = require('../Models/securityLog');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');

const enable2FA = async (req, res) => {
  try {
    const secret = speakeasy.generateSecret({ length: 20 });
    const user = await User.findByIdAndUpdate(req.user.id, {
      twoFactorSecret: secret.base32
    }, { new: true });

    const otpauth = secret.otpauth_url;
    const qr = await qrcode.toDataURL(otpauth);

    res.json({ qrCode: qr, secret: secret.base32 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const verify2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user.id);

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token
    });

    if (verified) {
      user.twoFactorEnabled = true;
      await user.save();
      res.json({ message: '2FA enabled successfully' });
    } else {
      res.status(401).json({ message: 'Invalid token' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const logs = await SecurityLog.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const downloadGDPRReport = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -twoFactorSecret');
    const data = {
      user: user.toObject(),
      message: "Your personal data as per GDPR compliance",
      exportedAt: new Date()
    };

    res.json(data); // In production: generate PDF
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { enable2FA, verify2FA, getAuditLogs, downloadGDPRReport };