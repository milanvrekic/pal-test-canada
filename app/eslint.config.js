// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'src/content/*'],
  },
  {
    rules: {
      // Plain apostrophes and quotes in copy are fine in JSX text.
      'react/no-unescaped-entities': 'off',
      // TypeScript already checks these imports; this rule misreads expo-notifications' re-exported enums.
      'import/namespace': 'off',
      // React Compiler advisories: the compiler skips a component it can't optimise, so these don't break anything.
      // Kept visible as warnings, to fix when the code is touched.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/purity': 'warn',
    },
  },
]);
