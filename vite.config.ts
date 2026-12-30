import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { meta } from './src/data/pages.ts'
import { site, ui } from './src/data/site.ts'
import { paths } from './src/data/paths.ts'
import { conference } from './src/data/conference.ts'

function pageEntries(): Plugin {
  return {
    name: 'pearl-page-entries', apply: 'build', enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') this.error('Missing index.html')
      const template = String(index.source)
      const business = JSON.stringify({
        '@context':'https://schema.org','@type':'LocalBusiness', name:site.studioName,
        address:site.address, telephone:site.studioPhone.phoneHref.slice(4),
      })
      for (const [path, [title, description]] of Object.entries(meta)) {
        const image = path === paths.conference ? conference.media.hero : site.hero
        const source = template.replace('</head>', `<title>${title}</title>
    <link rel="icon" type="image/png" href="${site.icon}">
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${ui.url + image}">
    <script type="application/ld+json">${business}</script>
  </head>`)
        if (path === '/') index.source = source
        else this.emitFile({ type:'asset', fileName:path.slice(1)+'/index.html', source })
      }
    },
  }
}
export default defineConfig({
  base:'/pearl/', plugins:[react(), tailwindcss(), pageEntries()],
  build:{rolldownOptions:{output:{codeSplitting:{
    groups:[{name:'catalog-data',test:/catalog\.json$/}],
  }}}},
})
