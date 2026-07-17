import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'viko',
  description: 'Contracts, workflows, and skills for any AI coding agent.',
  lang: 'en-US',
  lastUpdated: true,
  cleanUrls: true,

  head: [['meta', { name: 'theme-color', content: '#3aa676' }]],

  themeConfig: {
    siteTitle: 'viko',
    outline: { level: [2, 3], label: 'On this page' },

    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Concepts', link: '/concepts/layers' },
      { text: 'Reference', link: '/reference/commands' },
      { text: 'GitHub', link: 'https://github.com/maoxiaoquan/viko' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Getting Started',
          items: [
            { text: 'Introduction', link: '/guide/getting-started' },
            { text: 'Quick Start', link: '/guide/quick-start' },
            { text: 'The Handoff', link: '/guide/handoff' },
          ],
        },
        {
          text: 'Working with viko',
          items: [
            { text: 'Specs', link: '/guide/specs' },
            { text: 'Skills', link: '/guide/skills' },
            { text: 'Workflows', link: '/guide/workflows' },
            { text: 'Sessions', link: '/guide/sessions' },
            { text: 'Generate to Tools', link: '/guide/generate' },
          ],
        },
      ],
      '/concepts/': [
        {
          text: 'Concepts',
          items: [
            { text: 'The Four Layers', link: '/concepts/layers' },
            { text: 'The Dependency Graph', link: '/concepts/dag' },
            { text: 'Pressure Tests', link: '/concepts/pressure-tests' },
          ],
        },
      ],
      '/reference/': [
        {
          text: 'Reference',
          items: [
            { text: 'Commands', link: '/reference/commands' },
            { text: 'Artifact Formats', link: '/reference/formats' },
            { text: 'Adding a Tool', link: '/reference/add-tool' },
          ],
        },
      ],
    },

    socialLinks: [{ icon: 'github', link: 'https://github.com/maoxiaoquan/viko' }],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 Viko Contributors',
    },

    search: { provider: 'local' },
  },
});
