/* Google アナリティクス 4（GA4）
 * 測定ID（G-XXXXXXXXXX）を下に入れると計測が始まります。空のあいだは何も読み込みません。 */
(function () {
  var GA_MEASUREMENT_ID = 'G-YLS6HS4WT1';
  if (!GA_MEASUREMENT_ID) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
  /* 問い合わせ導線のクリックを計測 */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.indexOf('glyce.jp/contact') !== -1) window.gtag('event', 'contact_click', { link_url: href });
    else if (href.indexOf('lin.ee') !== -1) window.gtag('event', 'line_click', { link_url: href });
  });
})();
