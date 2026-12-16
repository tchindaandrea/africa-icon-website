/*
 * Africa ICON site analytics (Google Analytics 4).
 *
 * To turn tracking on, paste your Measurement ID (it looks like "G-XXXXXXXXXX")
 * between the quotes below. Until then this file does nothing.
 *
 * Google Analytics records page views, visitors, time on site and traffic
 * sources on its own. This file adds named events for the clicks we care about:
 *   donate_click   any link to the GoFundMe page
 *   social_click   Instagram links
 *   email_click    mailto: links (info@ / partnerships@)
 *   button_click   any other button-styled link (.btn)
 * Each event carries link_text, link_url, link_location (header, nav, footer
 * or page) and page_path, so you can see which Donate button people use.
 *
 * On localhost the events are printed to the browser console instead of sent,
 * so testing the site never counts as real traffic.
 */
(function () {
  var GA_MEASUREMENT_ID = '';

  var host = location.hostname;
  var isLocal = host === 'localhost' || host === '127.0.0.1' || host === '' || host === '[::1]';
  var enabled = GA_MEASUREMENT_ID !== '' && !isLocal;

  if (enabled) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID);
  }

  function send(name, params) {
    if (enabled) {
      window.gtag('event', name, params);
    } else if (isLocal) {
      console.info('[analytics] ' + name, params);
    }
  }

  function locationOf(el) {
    if (el.closest('.main-nav')) return 'nav';
    if (el.closest('header')) return 'header';
    if (el.closest('footer')) return 'footer';
    return 'page';
  }

  function eventFor(a) {
    var href = a.getAttribute('href') || '';
    if (/gofund\.me|gofundme\.com/i.test(href)) return 'donate_click';
    if (/instagram\.com/i.test(href)) return 'social_click';
    if (/^mailto:/i.test(href)) return 'email_click';
    if (a.classList.contains('btn')) return 'button_click';
    return null;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var name = eventFor(a);
    if (!name) return;
    send(name, {
      link_text: (a.textContent.trim() || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').slice(0, 100),
      link_url: a.href.replace(/^mailto:/i, ''),
      link_location: locationOf(a),
      page_path: location.pathname
    });
  }, true);
})();
