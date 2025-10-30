'use strict';

app.controller('AuthController', ['$scope', '$location', 'AuthService', function ($scope, $location, AuthService) {
  $scope.form = { username: '', email: '', password: '' };
  $scope.error = '';
  $scope.loading = false;

  $scope.login = function () {
    $scope.loading = true; $scope.error = '';
    AuthService.login({ email: $scope.form.email, password: $scope.form.password })
      .then(function () { $location.path('/'); })
      .catch(function (err) { $scope.error = (err.data && err.data.message) || 'Login failed'; })
      .finally(function () { $scope.loading = false; });
  };

  $scope.register = function () {
    $scope.loading = true; $scope.error = '';
    AuthService.register($scope.form)
      .then(function () { $location.path('/'); })
      .catch(function (err) { $scope.error = (err.data && err.data.message) || 'Registration failed'; })
      .finally(function () { $scope.loading = false; });
  };
}]);
