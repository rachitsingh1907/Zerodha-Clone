module.exports = {
  testEnvironment: "node",
  clearMocks: true,
  testMatch: ["**/__tests__/**/*.(test|spec).js"],
  collectCoverageFrom: [
    "controllers/**/*.js",
    "middlewares/**/*.js",
    "routes/**/*.js",
    "app.js",
    "!**/node_modules/**",
  ],
};
