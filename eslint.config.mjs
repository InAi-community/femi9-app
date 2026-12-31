import expo from 'eslint-config-expo/flat.js';

export default [...expo, // TypeScript already checks these, and this rule can't read some Expo packages.
  { rules: { 'import/namespace': 'off' } },
  { ignores: ['dist/*', 'compare/*', 'android/*', 'ios/*'] }];
