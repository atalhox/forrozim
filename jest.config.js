export default {
  testPathIgnorePatterns: ['/node_modules/', '/examples'],
  testEnvironment: 'jsdom',
  collectCoverage: true,
  coverageDirectory: 'coverage',
  transform: {
    '^.+\\.(js|jsx)$': 'babel-jest',
  },
  extensionsToTreatAsEsm: ['.jsx'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.module\\.css$': '<rootDir>/tests/estilos.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
