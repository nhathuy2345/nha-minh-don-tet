import parser from '@babel/eslint-parser';
import next from '@next/eslint-plugin-next';
import hooks from 'eslint-plugin-react-hooks';

export default [{
  files: ['src/**/*.{ts,tsx}'],
  languageOptions: {
    parser,
    parserOptions: {
      requireConfigFile: false,
      babelOptions: { parserOpts: { plugins: ['typescript', 'jsx'] } },
    },
  },
  plugins: { '@next/next': next, 'react-hooks': hooks },
  rules: {
    ...next.configs.recommended.rules,
    ...next.configs['core-web-vitals'].rules,
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    'no-debugger': 'error',
    'no-duplicate-case': 'error',
    'no-unreachable': 'error',
  },
}];
