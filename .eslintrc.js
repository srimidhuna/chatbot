/**
 * ESLint Configuration
 */

module.exports = {
    env: {
        node: true,
        es2022: true,
        jest: true
    },
    extends: ['eslint:recommended'],
    parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module'
    },
    rules: {
        'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
        'no-console': 'warn',
        'prefer-const': 'error',
        'no-var': 'error',
        'eqeqeq': ['error', 'always'],
        'curly': ['error', 'all'],
        'semi': ['error', 'always'],
        'quotes': ['error', 'single', { allowTemplateLiterals: true }],
        'indent': ['error', 4, { SwitchCase: 1 }],
        'comma-dangle': ['error', 'never'],
        'no-trailing-spaces': 'error',
        'eol-last': ['error', 'always']
    },
    ignorePatterns: [
        'node_modules/',
        'coverage/',
        'logs/',
        'uploads/',
        'public/'
    ]
};
