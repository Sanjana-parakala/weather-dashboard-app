'use strict';

var mongoose = require('mongoose');

var SearchSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  city: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Search', SearchSchema);
