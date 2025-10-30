'use strict';

app.factory('AuthService', ['$http', function ($http) {
  var KEY = 'jwt_token';
  var USER = 'user_info';

  function save(token, user) { localStorage.setItem(KEY, token); if (user) localStorage.setItem(USER, JSON.stringify(user)); }
  function clear() { localStorage.removeItem(KEY); localStorage.removeItem(USER); }

  return {
    register: function (form) { return $http.post('/api/users/register', form).then(function (res) { save(res.data.token, res.data.user); return res; }); },
    login: function (form) { return $http.post('/api/users/login', form).then(function (res) { save(res.data.token, res.data.user); return res; }); },
    logout: function () { clear(); },
    getToken: function () { return localStorage.getItem(KEY); },
    isAuthenticated: function () { return !!localStorage.getItem(KEY); },
    getUser: function () { try { return JSON.parse(localStorage.getItem(USER) || 'null'); } catch (e) { return null; } }
  };
}]);
