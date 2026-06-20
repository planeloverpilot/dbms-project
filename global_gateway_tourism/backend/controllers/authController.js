const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret123', {
    expiresIn: '30d',
  });
};

exports.register = async (req, res) => {
  try {
    const { FullName, EmailAddress, Password, PhoneNumber, AccountRole } = req.body;

    const userExists = await User.findOne({ where: { EmailAddress } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const PasswordHash = await bcrypt.hash(Password, salt);

    const user = await User.create({
      FullName,
      EmailAddress,
      PasswordHash,
      PhoneNumber,
      AccountRole: AccountRole || 'Customer'
    });

    res.status(201).json({
      success: true,
      token: generateToken(user.UserID, user.AccountRole),
      user: {
        id: user.UserID,
        FullName: user.FullName,
        EmailAddress: user.EmailAddress,
        AccountRole: user.AccountRole
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { EmailAddress, Password } = req.body;

    if (!EmailAddress || !Password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    const user = await User.findOne({ where: { EmailAddress } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(Password, user.PasswordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      token: generateToken(user.UserID, user.AccountRole),
      user: {
        id: user.UserID,
        FullName: user.FullName,
        EmailAddress: user.EmailAddress,
        AccountRole: user.AccountRole
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['PasswordHash'] }
    });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
