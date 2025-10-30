'use strict';

require('dotenv').config();

var express = require('express');
var path = require('path');
var logger = require('morgan');
var bodyParser = require('body-parser');
var cors = require('cors');
var mongoose = require('mongoose');

var app = express();

// MongoDB connection
var mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/weather_dashboard';
mongoose
  .connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(function () { console.log('MongoDB connected'); })
  .catch(function (err) { console.error('MongoDB connection error:', err.message); });

// Middlewares
app.use(logger('dev'));
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// API routes
var userRoutes = require('./api/routes/users');
var weatherRoutes = require('./api/routes/weather');
app.use('/api/users', userRoutes);
app.use('/api/weather', weatherRoutes);

// Static files (client and node_modules for frontend libs)
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));
app.use(express.static(path.join(__dirname, 'client')));

// SPA fallback - serve index.html for unknown routes (so AngularJS routing works)
app.get('*', function (req, res) {
  res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

module.exports = app;
