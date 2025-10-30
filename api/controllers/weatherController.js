"use strict";

var axios = require('axios');
var Search = require('../models/search');
var jwt = require('jsonwebtoken');

function tryGetUserFromHeader(req) {
  var header = req.headers['authorization'] || '';
  var parts = header.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') {
    try {
      var token = parts[1];
      var decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
      return decoded;
    } catch (e) {
      return null;
    }
  }
  return null;
}

function fmtDate(d) {
  return d.toISOString().slice(0, 10);
}

// Map Open-Meteo daily arrays into array of objects
function mapOpenMeteoDaily(daily) {
  var result = [];
  if (!daily || !daily.time) return result;
  for (var i = 0; i < daily.time.length; i++) {
    var date = daily.time[i];
    var tmax = (daily.temperature_2m_max && daily.temperature_2m_max[i] != null) ? daily.temperature_2m_max[i] : null;
    var tmin = (daily.temperature_2m_min && daily.temperature_2m_min[i] != null) ? daily.temperature_2m_min[i] : null;
    var temp = null;
    if (tmax != null && tmin != null) temp = (tmax + tmin) / 2;
    var precip = (daily.precipitation_sum && daily.precipitation_sum[i] != null) ? daily.precipitation_sum[i] : null;
    var wind = (daily.windspeed_10m_max && daily.windspeed_10m_max[i] != null) ? daily.windspeed_10m_max[i] : null;
    result.push({ date: date, temp: temp, temp_max: tmax, temp_min: tmin, precipitation: precip, wind_speed: wind });
  }
  return result;
}

exports.search = function (req, res) {
  var city = (req.query.city || '').trim();
  if (!city) return res.status(400).json({ message: 'city is required' });

  var user = tryGetUserFromHeader(req);

  // Use Open-Meteo geocoding to resolve city -> lat/lon
  var geocodeUrl = 'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&count=1';

  axios.get(geocodeUrl).then(function (gresp) {
    var results = gresp.data && gresp.data.results ? gresp.data.results : [];
    if (!results || !results.length) return res.status(404).json({ message: 'Location not found' });
    var place = results[0];
    var lat = place.latitude;
    var lon = place.longitude;
    var resolvedName = place.name + (place.country ? (', ' + place.country) : '');

    // Prepare date range for last 15 days (including today)
    var end = new Date();
    var start = new Date();
    start.setDate(end.getDate() - 14);
    var startStr = fmtDate(start);
    var endStr = fmtDate(end);

    // Request both current weather and daily data; include hourly humidity/pressure to try to extract current values
    var params = [
      'latitude=' + lat,
      'longitude=' + lon,
      'current_weather=true',
      'timezone=auto',
      'start_date=' + startStr,
      'end_date=' + endStr,
      'daily=temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,relative_humidity_2m_mean',
      'hourly=relativehumidity_2m,surface_pressure'
    ].join('&');

    var omUrl = 'https://api.open-meteo.com/v1/forecast?' + params;

    return axios.get(omUrl).then(function (omResp) {
      var data = omResp.data || {};
      var current = (data.current_weather) ? {
        temp: data.current_weather.temperature != null ? data.current_weather.temperature : null,
        wind_speed: data.current_weather.windspeed != null ? data.current_weather.windspeed : null,
        weathercode: data.current_weather.weathercode != null ? data.current_weather.weathercode : null,
        time: data.current_weather.time
      } : { temp: null, wind_speed: null };

      // Try to extract humidity and pressure for the current time from hourly arrays
      if (data.hourly && data.hourly.time && data.hourly.time.length) {
        var idx = data.hourly.time.indexOf(current.time);
        if (idx === -1) {
          // fallback: use last hourly index
          idx = data.hourly.time.length - 1;
        }
        if (idx >= 0) {
          current.humidity = (data.hourly.relativehumidity_2m && data.hourly.relativehumidity_2m[idx] != null) ? data.hourly.relativehumidity_2m[idx] : null;
          current.pressure = (data.hourly.surface_pressure && data.hourly.surface_pressure[idx] != null) ? data.hourly.surface_pressure[idx] : null;
        }
      }

      var dailySeries = mapOpenMeteoDaily(data.daily || {});

      // If daily means for humidity/pressure are not provided, compute from hourly
      var hasDailyHumidity = data.daily && data.daily.relative_humidity_2m_mean;
      var hourly = data.hourly || {};
      var hTimes = hourly.time || [];
      var hHumidity = hourly.relativehumidity_2m || [];
      var hPressure = hourly.surface_pressure || [];

      // Build maps of date => {sum, count}
      var humMap = {};
      var prsMap = {};
      if (!hasDailyHumidity || (hourly && hTimes.length)) {
        for (var j = 0; j < hTimes.length; j++) {
          var dkey = (new Date(hTimes[j])).toISOString().slice(0, 10);
          if (hHumidity && hHumidity[j] != null) {
            if (!humMap[dkey]) humMap[dkey] = { sum: 0, count: 0 };
            humMap[dkey].sum += hHumidity[j];
            humMap[dkey].count += 1;
          }
          if (hPressure && hPressure[j] != null) {
            if (!prsMap[dkey]) prsMap[dkey] = { sum: 0, count: 0 };
            prsMap[dkey].sum += hPressure[j];
            prsMap[dkey].count += 1;
          }
        }
      }

      for (var k = 0; k < dailySeries.length; k++) {
        var dd = dailySeries[k];
        // Prefer API-provided daily humidity mean if present
        if (data.daily && data.daily.relative_humidity_2m_mean && data.daily.relative_humidity_2m_mean[k] != null) {
          dd.humidity_mean = data.daily.relative_humidity_2m_mean[k];
        } else {
          var hm = humMap[dd.date];
          dd.humidity_mean = hm && hm.count ? hm.sum / hm.count : null;
        }
        var pm = prsMap[dd.date];
        dd.pressure_mean = pm && pm.count ? pm.sum / pm.count : null;
      }

      var response = {
        city: resolvedName,
        coords: { lat: lat, lon: lon },
        current: current,
        daily: dailySeries
      };

      // Save search for authenticated users
      if (user && user.id) {
        var search = new Search({ userId: user.id, city: resolvedName });
        search.save().catch(function () { /* noop */ });
      }

      res.json(response);
    });
  }).catch(function (err) {
    var status = (err && err.response && err.response.status) || 500;
    res.status(status).json({ message: 'Failed to fetch weather', error: (err && err.message) || 'error' });
  });
};

exports.recent = function (req, res) {
  var user = tryGetUserFromHeader(req);
  if (!user || !user.id) return res.status(401).json({ message: 'Unauthorized' });

  Search.find({ userId: user.id }).sort({ date: -1 }).limit(10).then(function (items) {
    res.json(items);
  }).catch(function (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  });
};

exports.remove = function (req, res) {
  var user = tryGetUserFromHeader(req);
  if (!user || !user.id) return res.status(401).json({ message: 'Unauthorized' });

  var id = req.params.id;
  Search.findOneAndDelete({ _id: id, userId: user.id }).then(function (doc) {
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  }).catch(function (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  });
};
