/*
  Google Ads "Add to cart" conversion.
  Fires once for every successful add to cart, whichever button was used
  (product page, sticky bar, shelves, floating video). It listens to the cart
  request itself, so it only fires when the item really went into the cart.
*/
(function () {
  if (window.__sehatAddToCartTracking) return;
  window.__sehatAddToCartTracking = true;

  var SEND_TO = 'AW-17286427346/AnB7CJjZzscbENLl57JA';
  var VALUE = 1.0;
  var CURRENCY = 'INR';

  function fireConversion() {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', 'conversion', {
      send_to: SEND_TO,
      value: VALUE,
      currency: CURRENCY
    });
  }

  function isAddToCart(url, method) {
    return method === 'POST' && /\/cart\/add(\.js)?(\?|$)/.test(url);
  }

  // Shopify's own storefront code (and the theme) sends add-to-cart through fetch().
  var originalFetch = window.fetch;
  if (typeof originalFetch === 'function') {
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      var promise = originalFetch.apply(this, arguments);
      if (isAddToCart(url, method)) {
        promise.then(function (response) {
          if (response && response.ok) fireConversion();
        }).catch(function () {});
      }
      return promise;
    };
  }

  // Older forms post the request with XMLHttpRequest.
  var originalOpen = XMLHttpRequest.prototype.open;
  var originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__sehatAddToCart = isAddToCart(String(url), String(method).toUpperCase());
    return originalOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    if (this.__sehatAddToCart) {
      this.addEventListener('load', function () {
        if (this.status >= 200 && this.status < 300) fireConversion();
      });
    }
    return originalSend.apply(this, arguments);
  };
})();
