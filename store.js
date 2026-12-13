// Store products. Edit this list to add, remove or change apps.
//
// url        website the card links to ("" for none)
// image      logo shown at the top of the card ("" shows a "Coming soon" panel)
// imageBg    "light" for dark logos, "dark" for white logos
// appStore / playStore   the store URL, or "" for "Coming soon"
// status     { level: "ok" (green) | "busy" (orange) | "dev" (gray), text: "..." }
var PRODUCTS = [
  {
    title: 'EuroTrade',
    url: 'https://eurotrade.mk',
    desc: 'European car marketplace. Buy, sell, check vehicle history, calculate import costs and arrange transport.',
    tags: ['Automotive', 'Marketplace'],
    image: 'images/products/eurotrade.svg',
    imageBg: 'light',
    appStore: '',
    playStore: '',
    status: { level: 'ok', text: 'Operational' }
  },
  {
    title: 'HostBuzz',
    url: 'https://hostbuzz.app',
    desc: 'Reservations management for restaurants and properties, synced with Google, Booking.com and Airbnb.',
    tags: ['Hospitality', 'Reservations'],
    image: 'images/products/hostbuzz.png',
    imageBg: 'dark',
    appStore: '',
    playStore: '',
    status: { level: 'busy', text: 'Operational (light load)' }
  },
  {
    title: 'AI Tool',
    url: '',
    desc: 'A new AI product for businesses. Still in the oven.',
    tags: ['Artificial intelligence'],
    image: '',
    appStore: '',
    playStore: '',
    status: { level: 'dev', text: 'In development' }
  },
  {
    title: 'Healthcare',
    url: '',
    desc: 'A new product for the health industry. Still in the oven.',
    tags: ['Healthcare'],
    image: '',
    appStore: '',
    playStore: '',
    status: { level: 'dev', text: 'In development' }
  },
  {
    title: 'Enterprise',
    url: '',
    desc: 'A platform for larger organizations: single sign-on, roles and permissions, audit logs and dedicated support. Still in the oven.',
    tags: ['Enterprise', 'B2B'],
    image: '',
    appStore: '',
    playStore: '',
    status: { level: 'dev', text: 'In development' }
  }
];

(function () {
  var list = document.getElementById('products');
  if (!list) return;

  var APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>';

  var STORES = {
    apple: { logo: APPLE, small: 'Download on the', name: 'App Store' },
    google: { logo: PLAY, small: 'Get it on', name: 'Google Play' }
  };

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function link(url, inner, cls) {
    if (!url) return inner;
    return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(url) + '" target="_blank" rel="noopener">' + inner + '</a>';
  }

  function storeBadge(key, url) {
    var st = STORES[key];
    var inner = st.logo + '<span><small>' + (url ? st.small : 'Coming soon to') + '</small>' + st.name + '</span>';
    if (!url) return '<span class="store-badge soon">' + inner + '</span>';
    return '<a class="store-badge" href="' + esc(url) + '" target="_blank" rel="noopener" aria-label="' + st.small + ' ' + st.name + '">' + inner + '</a>';
  }

  function media(p) {
    if (!p.image) {
      return '<div class="product-media soon"><img src="images/logo-black.svg" alt=""><span>Coming soon</span></div>';
    }
    var img = '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '">';
    return link(p.url, '<div class="product-media ' + (p.imageBg === 'dark' ? 'dark' : 'light') + '">' + img + '</div>', 'media-link');
  }

  function host(url) {
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }

  list.innerHTML = PRODUCTS.map(function (p) {
    return (
      '<article class="product">' +
        media(p) +
        '<div class="product-body">' +
          '<h2>' + link(p.url, esc(p.title)) + '</h2>' +
          (p.desc ? '<p class="desc">' + esc(p.desc) + '</p>' : '') +
          '<ul class="tags">' + p.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
          '<div class="stores">' +
            storeBadge('apple', p.appStore) +
            storeBadge('google', p.playStore) +
          '</div>' +
          (p.url ? link(p.url, esc(host(p.url)) + ' ↗', 'visit') : '') +
        '</div>' +
        '<p class="status"><span class="dot ' + esc(p.status.level) + '"></span>' + esc(p.status.text) + '</p>' +
      '</article>'
    );
  }).join('');
})();
