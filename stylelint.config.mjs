/** 仓库内的 CSS、SCSS 和 Vue 样式块共用一套检查规则。 */
export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['**/node_modules/**', '**/dist/**', 'apps/*/public/vendor/**'],
  overrides: [
    { files: ['**/*.scss'], customSyntax: 'postcss-scss' },
    { files: ['**/*.vue'], customSyntax: 'postcss-html' }
  ],
  rules: {
    'selector-class-pattern': null,
    'selector-id-pattern': null,
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['deep'] }],
    'import-notation': 'string',
    'media-feature-range-notation': null,
    'value-keyword-case': null,
    // Prettier 统一处理规则间空行；避免 Stylelint 与格式化脚本反复改写同一文件。
    'rule-empty-line-before': null,
    // 布局的悬浮、折叠和弹层选择器必须按交互优先级覆盖，不能按特异性机械重排。
    'no-descending-specificity': null
  }
}
