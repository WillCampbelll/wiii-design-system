import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'

// Branding for Storybook's own frame (sidebar, toolbar, browser tab)
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'WIII Design System',
    brandUrl: 'https://github.com/WillCampbelll/wiii-design-system',
    brandTarget: '_blank',
  }),
})

// Storybook ends every browser-tab title with "⋅ Storybook" and has no setting for it,
// so swap the ending whenever Storybook changes the title
const SUFFIX = /⋅ Storybook$/
const renameTab = () => {
  if (SUFFIX.test(document.title)) document.title = document.title.replace(SUFFIX, '⋅ WIII Design System')
}
new MutationObserver(renameTab).observe(document.head, { childList: true, subtree: true, characterData: true })
renameTab()
