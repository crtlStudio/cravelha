// Guarda a aplicação no aparelho, para abrir sem internet
const CACHE = 'cravelha'

// Guarda a página e os ficheiros que ela usa, e apaga os das versões antigas.
// A página fica para o fim: se algum ficheiro falhar, continua a valer a versão anterior
async function guardar(resposta) {
  const html = await resposta.text()
  const ficheiros = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => new URL(m[1], self.location).href)
  const pagina = new URL('/', self.location).href

  const cache = await caches.open(CACHE)
  const guardados = (await cache.keys()).map((pedido) => pedido.url)
  await cache.addAll(ficheiros.filter((f) => !guardados.includes(f)))
  await cache.put(pagina, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
  await Promise.all(guardados.filter((g) => g !== pagina && !ficheiros.includes(g)).map((g) => cache.delete(g)))
}

self.addEventListener('install', (e) => {
  e.waitUntil(fetch('/', { cache: 'no-store' }).then(guardar))
})

self.addEventListener('fetch', (e) => {
  const { pathname, origin } = new URL(e.request.url)

  if (e.request.mode === 'navigate') {
    // Com internet, abre sempre a versão mais recente
    e.respondWith(
      fetch(e.request)
        .then((resposta) => {
          if (resposta.ok && pathname === '/') e.waitUntil(guardar(resposta.clone()).catch(() => {}))
          return resposta
        })
        .catch(() => caches.match('/')),
    )
  } else if (origin === self.location.origin && pathname.startsWith('/assets/')) {
    // O nome destes ficheiros muda a cada versão, por isso o guardado está sempre certo
    e.respondWith(caches.match(e.request, { ignoreVary: true }).then((guardado) => guardado ?? fetch(e.request)))
  }
})
