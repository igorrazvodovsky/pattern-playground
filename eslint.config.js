// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook';

import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

// Figures render through `@shared/format`, never at the call site.
// Two faults it catches — a pinned locale overriding the reader, and a bare
// `toLocale*` that states no format and so falls back to the locale's default
// short form. Routing through the module also keeps the memoised `Intl`
// instances, without which every cell pays ~30 µs of constructor.
// See Storybook `Foundations/Figures` and plans/*/2026-07-figures.md.
const figuresRules = [
  {
    selector: 'CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/]',
    message: 'Format through @shared/format, not toLocale*. See Foundations/Figures.',
  },
  {
    selector:
      "NewExpression[callee.object.name='Intl'][callee.property.name=/^(DateTimeFormat|NumberFormat|RelativeTimeFormat)$/]",
    message:
      'Construct Intl formatters in @shared/format, where they are memoised. See Foundations/Figures.',
  },
];

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    ignores: [
      '**/dist/**',
      '**/storybook-static/**',
      '**/.astro/**',
      '**/node_modules/**',
      '**/public/storybook/**',
      '**/.obsidian/**',
      '**/.agents/skills/roughshow/**',
      '**/.claude/skills/roughshow/**',
    ],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,jsx,jsx,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    languageOptions: { globals: globals.browser },
    rules: {
      // The two classic hooks rules. The plugin's v7 `recommended` set also
      // carries the React Compiler rules (refs, set-state-in-effect, purity…),
      // which are not adopted here.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-namespace': [
        'error',
        {
          allowDeclarations: true,
          allowDefinitionFiles: true,
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    files: ['**/src/components/**/*.ts'],
    ignores: ['**/src/components/register-all.ts', '**/src/components/component-registry.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.object.name='customElements'][callee.property.name='define']",
          message:
            'Register components via src/components/register-all.ts. See .claude/rules/web-components.md',
        },
      ],
    },
  },
  {
    files: ['**/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'CallExpression[callee.property.name=/^(querySelector|querySelectorAll|closest|matches)$/] > Literal[value=/^\\[(role|aria-)/]',
          message:
            'Use data-* attributes as JS hooks, not role/aria-*. See .claude/rules/web-components.md',
        },
        {
          selector: "CallExpression[callee.property.name='getAttribute'] > Literal[value='role']",
          message:
            'Use data-* attributes or the tag name as JS hooks, not role. See .claude/rules/web-components.md',
        },
        // No inline styles on any element. A `style` prop may only hand runtime
        // values to CSS as custom properties: an object literal, optionally
        // cast, whose keys all start with `--`.
        {
          selector: [
            "JSXAttribute[name.name='style']:has(> Literal)",
            "JSXAttribute[name.name='style']:has(> JSXExpressionContainer[expression.type!=/^(ObjectExpression|TSAsExpression)$/])",
            "JSXAttribute[name.name='style']:has(> JSXExpressionContainer[expression.type='TSAsExpression'][expression.expression.type!='ObjectExpression'])",
            ...[
              "JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression",
              "JSXAttribute[name.name='style'] > JSXExpressionContainer > TSAsExpression > ObjectExpression",
            ].map(
              (object) =>
                `${object}:matches(${[
                  ':has(> SpreadElement)',
                  ':has(> Property[computed=true])',
                  ":has(> Property[key.type='Identifier'])",
                  ":has(> Property[key.type='Literal']:not([key.value=/^--/]))",
                ].join(', ')})`,
            ),
          ].join(', '),
          message:
            'Use CSS classes, not inline styles; pass runtime values as custom properties. See .claude/rules/styling.md',
        },
        ...figuresRules,
      ],
    },
  },
  {
    // shared/ has no `src/` segment, so the block above doesn't reach it.
    files: ['shared/**/*.{ts,tsx}'],
    ignores: ['shared/format/**'],
    rules: {
      'no-restricted-syntax': ['error', ...figuresRules],
    },
  },
  {
    files: ['**/server/**/*.{ts,js}', 'scripts/**/*.{ts,js,mjs}'],
    rules: {
      'no-console': 'off',
    },
  },
  {
    files: ['**/src/stories/**/*.{ts,tsx}', '**/src/tldraw/**/*.{ts,tsx}'],
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    // Ambient declaration files reach generated types (Astro's .astro/types.d.ts)
    // by path reference; there is no module to import.
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/triple-slash-reference': 'off',
    },
  },
  ...storybook.configs['flat/recommended'],
];
