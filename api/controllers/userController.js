'use strict';

var bcrypt = require('bcrypt');
var jwt = require('jsonwebtoken');
var User = require('../models/user');

function generateToken(user) {
  var payload = { id: user._id, username: user.username, email: user.email };
  var secret = process.env.JWT_SECRET || 'dev_secret';
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

exports.register = function (req, res) {
  var username = req.body.username;
  var email = req.body.email;
  var password = req.body.password;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'username, email, and password are required' });
  }

  User.findOne({ email: email }).then(function (existing) {
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    bcrypt.hash(password, 10).then(function (hash) {
      var user = new User({ username: username, email: email, password: hash });
      user
        .save()
        .then(function (saved) {
          var token = generateToken(saved);
          res.status(201).json({ token: token, user: { id: saved._id, username: saved.username, email: saved.email } });
        })
        .catch(function (err) { res.status(500).json({ message: 'Error saving user', error: err.message }); });
    });
  }).catch(function (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  });
};

exports.login = function (req, res) {
  var email = req.body.email;
  var password = req.body.password;

  if (!email || !password) return res.status(400).json({ message: 'email and password required' });

  User.findOne({ email: email }).then(function (user) {
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    bcrypt.compare(password, user.password).then(function (match) {
      if (!match) return res.status(401).json({ message: 'Invalid credentials' });
      var token = generateToken(user);
      res.json({ token: token, user: { id: user._id, username: user.username, email: user.email } });
    });
  }).catch(function (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  });
};
