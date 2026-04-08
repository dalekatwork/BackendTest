export default {
    testEnvironment: 'node',
    transform: {},
    setupFiles: ['./tests/env.js'],
    testMatch: ['**/*.test.js'],
    testPathIgnorePatterns: ['/node_modules/'],
    verbose: true,
}
