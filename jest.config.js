/**
 * Jest + ts-jest.
 * Dois projetos: "unit" (sem banco, milissegundos) e "integration"
 * (Supertest + PostgreSQL de testes). `npm test` roda os dois.
 */

// Mesmos aliases do tsconfig.json
const moduleNameMapper = {
  '^@domain/(.*)$': '<rootDir>/src/domain/$1',
  '^@application/(.*)$': '<rootDir>/src/application/$1',
  '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
  '^@main/(.*)$': '<rootDir>/src/main/$1',
  '^@tests/(.*)$': '<rootDir>/tests/$1',
};

// ts-jest só transpila (a checagem de tipos é feita no `npm run typecheck`)
const transform = {
  '^.+\\.ts$': [
    'ts-jest',
    {
      tsconfig: {
        target: 'ES2022',
        module: 'commonjs',
        moduleResolution: 'node',
        esModuleInterop: true,
        resolveJsonModule: true,
        isolatedModules: true,
      },
    },
  ],
};

const shared = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform,
  moduleNameMapper,
  clearMocks: true,
  setupFiles: ['<rootDir>/tests/setup-env.ts'],
};

/** @type {import('jest').Config} */
module.exports = {
  projects: [
    {
      ...shared,
      displayName: 'unit',
      testMatch: ['<rootDir>/tests/unit/**/*.spec.ts'],
    },
    {
      ...shared,
      displayName: 'integration',
      testMatch: ['<rootDir>/tests/integration/**/*.test.ts'],
      globalSetup: '<rootDir>/tests/integration/global-setup.ts',
    },
  ],

  // Cobertura das regras de negócio (domínio + casos de uso)
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/application/**/*.ts',
    '!src/domain/repositories/**',
    '!src/domain/gateways/**',
    '!src/domain/providers/**',
    '!src/application/dtos/**',
    '!src/**/*.d.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'lcov', 'html'],
  coverageThreshold: {
    global: { branches: 80, functions: 80, lines: 80, statements: 80 },
  },
};
