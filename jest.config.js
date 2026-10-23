import nextJest from 'next/jest.js';
const createJestConfig = nextJest({ dir: './' });
const customJestConfig = {
  displayName: 'gueton',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
};
export default createJestConfig(customJestConfig);
