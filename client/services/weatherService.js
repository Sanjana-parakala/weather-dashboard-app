'use strict';

app.factory('WeatherService', ['$http', function ($http) {
  return {
    search: function (city) { return $http.get('/api/weather/search', { params: { city: city } }); },
    recent: function () { return $http.get('/api/weather/recent'); },
    remove: function (id) { return $http.delete('/api/weather/delete/' + encodeURIComponent(id)); }
  };
}]);
