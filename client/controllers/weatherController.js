'use strict';

app.controller('WeatherController', ['$scope', '$timeout', 'WeatherService', function ($scope, $timeout, WeatherService) {
  $scope.city = '';
  $scope.loading = false;
  $scope.error = '';
  $scope.data = null;

  var charts = { avg: null, minmax: null, precip: null, humidity: null, pressure: null, wind: null };

  function mkDataset(label, color, data, fill) {
    return { label: label, data: data, borderColor: color, backgroundColor: color + (fill ? '55' : ''), fill: !!fill, tension: 0.25, spanGaps: true };
  }

  function ensureChart(id, configBuilder) {
    var ctx = document.getElementById(id);
    if (!ctx) return null;
    var chart = charts[id] || null;
    var cfg = configBuilder(chart);
    if (chart) { chart.data = cfg.data; chart.options = cfg.options; chart.update(); }
    else { chart = charts[id] = new Chart(ctx, cfg); }
    return chart;
  }

  function hasAny(arr) { return Array.isArray(arr) && arr.some(function (v) { return v != null; }); }

  $scope.hasSeries = function (key) {
    if (!$scope.data || !$scope.data.daily) return false;
    var d = $scope.data.daily;
    if (key === 'temp') return hasAny(d.map(function (x) { return x.temp; }));
    if (key === 'minmax') return hasAny(d.map(function (x) { return x.temp_min; })) || hasAny(d.map(function (x) { return x.temp_max; }));
    if (key === 'precipitation') return hasAny(d.map(function (x) { return x.precipitation; }));
    if (key === 'humidity') return hasAny(d.map(function (x) { return x.humidity_mean; }));
    if (key === 'pressure') return hasAny(d.map(function (x) { return x.pressure_mean; }));
    if (key === 'wind') return hasAny(d.map(function (x) { return x.wind_speed; }));
    return false;
  };

  function updateCharts() {
    if (!$scope.data || !$scope.data.daily) return;
    var d = $scope.data.daily;
    var labels = d.map(function (x) { return new Date(x.date).toLocaleDateString(); });

    // Average Temperature
    if ($scope.hasSeries('temp')) {
      ensureChart('avgTempChart', function () {
        return {
          type: 'line',
          data: { labels: labels, datasets: [mkDataset('Avg Temp (°C)', '#60a5fa', d.map(function (x) { return x.temp; }), true)] },
          options: { responsive: true, plugins: { legend: { display: true } }, scales: { y: { title: { display: true, text: '°C' } } } }
        };
      });
    }

    // Min/Max Temperature
    if ($scope.hasSeries('minmax')) {
      ensureChart('minMaxTempChart', function () {
        return {
          type: 'line',
          data: { labels: labels, datasets: [
            mkDataset('Min (°C)', '#34d399', d.map(function (x) { return x.temp_min; })),
            mkDataset('Max (°C)', '#f472b6', d.map(function (x) { return x.temp_max; }))
          ] },
          options: { responsive: true, plugins: { legend: { display: true } }, scales: { y: { title: { display: true, text: '°C' } } } }
        };
      });
    }

    // Precipitation
    if ($scope.hasSeries('precipitation')) {
      ensureChart('precipChart', function () {
        return {
          type: 'bar',
          data: { labels: labels, datasets: [mkDataset('Precip (mm)', '#93c5fd', d.map(function (x) { return x.precipitation; }), true)] },
          options: { responsive: true, plugins: { legend: { display: true } }, scales: { y: { title: { display: true, text: 'mm' } } } }
        };
      });
    }

    // Humidity mean
    if ($scope.hasSeries('humidity')) {
      ensureChart('humidityChart', function () {
        return {
          type: 'line',
          data: { labels: labels, datasets: [mkDataset('Humidity (%)', '#86efac', d.map(function (x) { return x.humidity_mean; }), true)] },
          options: { responsive: true, plugins: { legend: { display: true } }, scales: { y: { title: { display: true, text: '%' } } } }
        };
      });
    }

    // Pressure mean
    if ($scope.hasSeries('pressure')) {
      ensureChart('pressureChart', function () {
        return {
          type: 'line',
          data: { labels: labels, datasets: [mkDataset('Pressure (hPa)', '#c4b5fd', d.map(function (x) { return x.pressure_mean; }))] },
          options: { responsive: true, plugins: { legend: { display: true } }, scales: { y: { title: { display: true, text: 'hPa' } } } }
        };
      });
    }

    // Wind speed max
    if ($scope.hasSeries('wind')) {
      ensureChart('windChart', function () {
        return {
          type: 'line',
          data: { labels: labels, datasets: [mkDataset('Wind (m/s)', '#fbbf24', d.map(function (x) { return x.wind_speed; }))] },
          options: { responsive: true, plugins: { legend: { display: true } }, scales: { y: { title: { display: true, text: 'm/s' } } } }
        };
      });
    }
  }

  $scope.search = function () {
    if (!$scope.city) return;
    $scope.loading = true; $scope.error = '';
    WeatherService.search($scope.city).then(function (resp) {
      $scope.data = resp.data;
      $timeout(updateCharts, 0);
    }).catch(function (err) {
      $scope.error = (err.data && err.data.message) || 'Search failed';
    }).finally(function () { $scope.loading = false; });
  };

  // Listen for navbar recent click events
  $scope.$on('triggerCitySearch', function (_, city) {
    $scope.city = city || '';
    if ($scope.city) { $scope.search(); }
  });
}]);
