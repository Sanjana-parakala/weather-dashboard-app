'use strict';

var app = angular.module('weatherApp', ['ngRoute']);

app.config(['$routeProvider', '$locationProvider', '$httpProvider', function ($routeProvider, $locationProvider, $httpProvider) {
  $routeProvider
    .when('/', { templateUrl: 'views/dashboard.html', controller: 'WeatherController' })
    .when('/login', { templateUrl: 'views/login.html', controller: 'AuthController' })
    .when('/register', { templateUrl: 'views/register.html', controller: 'AuthController' })
    .otherwise({ redirectTo: '/' });

  // Use HTML5 mode to remove # from URLs
  $locationProvider.html5Mode({ enabled: true, requireBase: true });

  // Attach auth interceptor (lazy-resolve AuthService to avoid $http circular deps)
  $httpProvider.interceptors.push(['$q', '$injector', function ($q, $injector) {
    var _auth;
    function auth() { return _auth || (_auth = $injector.get('AuthService')); }
    return {
      request: function (config) {
        try {
          var token = auth().getToken();
          if (token) { config.headers.Authorization = 'Bearer ' + token; }
        } catch (e) { /* ignore */ }
        return config;
      },
      responseError: function (rejection) {
        try { if (rejection.status === 401) { auth().logout(); } } catch (e) { /* ignore */ }
        return $q.reject(rejection);
      }
    };
  }]);
}]);

app.run(['$rootScope', 'AuthService', function ($rootScope, AuthService) {
  $rootScope.isAuthenticated = function () { return AuthService.isAuthenticated(); };
  $rootScope.currentUser = function () { return AuthService.getUser(); };
  $rootScope.logout = function () { AuthService.logout(); };
}]);
