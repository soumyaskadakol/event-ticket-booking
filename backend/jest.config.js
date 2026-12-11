module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': [require.resolve('ts-jest'), {}],
  },
};
