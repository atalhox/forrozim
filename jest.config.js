export default {
  testPathIgnorePatterns: ['/node_modules/', '/examples'],
  testEnvironment: 'node',
  collectCoverage: true,
  coverageDirectory: 'coverage',
  transform: {},
  extensionsToTreatAsEsm: ['.jsx'],
};
