'use strict';

app.controller('NavbarController', ['$scope', '$location', '$timeout', 'WeatherService', 'AuthService', function ($scope, $location, $timeout, WeatherService, AuthService) {
  $scope.recent = [];

  function load() {
    if (AuthService.isAuthenticated()) {
      WeatherService.recent().then(function (resp) { $scope.recent = resp.data || []; }).catch(function () { $scope.recent = []; });
    } else {
      $scope.recent = [];
    }
  }

  $scope.deleteSearch = function (item) {
    WeatherService.remove(item._id).then(function () { load(); });
  };

  $scope.selectCity = function (city, $event) {
    if ($event && $event.preventDefault) $event.preventDefault();
    // Navigate to dashboard, then notify WeatherController to perform a search
    $location.path('/');
    $timeout(function () {
      $scope.$root.$broadcast('triggerCitySearch', city);
    }, 0);
  };

  $scope.goDashboard = function ($event) {
    if ($event && $event.preventDefault) $event.preventDefault();
    $location.path('/');
  };

  // Refresh when auth state might change
  $scope.$watch(function () { return AuthService.isAuthenticated(); }, function () { load(); });

  load();
}]);
