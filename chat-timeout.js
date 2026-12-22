(function () {
  if (window.__nvChatTimeout) return;
  window.__nvChatTimeout = true;
  var orig = window.fetch;
  if (typeof orig !== 'function') return;
  var LIMIT_MS = 30000;
  window.fetch = function (input, init) {
    var url = '';
    try {
      url = typeof input === 'string' ? input : (input && input.url) || '';
    } catch (e) {}
    if (String(url).indexOf('/webhook/nitiva-chat') === -1) {
      return orig.apply(this, arguments);
    }
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var opts = init ? Object.assign({}, init) : {};
    if (controller && !opts.signal) opts.signal = controller.signal;
    var timer = setTimeout(function () {
      if (controller) controller.abort();
    }, LIMIT_MS);
    return orig.call(this, input, opts).then(
      function (res) {
        clearTimeout(timer);
        return res;
      },
      function (err) {
        clearTimeout(timer);
        throw err;
      }
    );
  };
})();
