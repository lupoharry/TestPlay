module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/sqb-tests.spec.ts"],
  collectCoverageFrom: [
    "**/*.ts",
    "!**/*.spec.ts",
    "!**/node_modules/**",
    "!**/dist/**"
  ],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node"],
  globals: {
    "ts-jest": {
      tsconfig: {
        esModuleInterop: true
      }
    }
  },
  testTimeout: 30000
};
