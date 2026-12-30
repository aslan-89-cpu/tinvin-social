// The address bar shows only social.tin-vin.com in every part of the app (no index, no file names, no numbers).
// A room, live or other page keeps its real address in history.state, so refreshing the page stays on it.
(function () {
  "use strict";
  if (!/^https?:$/.test(location.protocol) || !window.history || !history.replaceState) return;
  var name = location.pathname.replace(/^\//, "").replace(/\.html$/, "");
  var main = name === "" || name === "index";
  var st = history.state;

  // refreshed (or came back) on a page shown as "/": the server sent the main app, so open the real page again
  if (main && st && /^\/(room|live|privacy|terms|tinvin-auth)([?#]|$)/.test(st.tvPage || "")) {
    location.replace(st.tvPage);
    return;
  }

  var page = main ? "" : "/" + name + location.search + location.hash;
  var rawPush = history.pushState, rawReplace = history.replaceState;
  if (page) {
    // other scripts add their own history entries (profile card, map): each one must remember the page too
    var keep = function (fn) {
      return function (s, title, url) { return fn.call(history, Object.assign({}, s || {}, { tvPage: page }), title, url); };
    };
    history.pushState = keep(rawPush);
    history.replaceState = keep(rawReplace);
  }

  var ready = false;
  function clean() {
    ready = true;
    if (location.pathname + location.search + location.hash !== "/") history.replaceState(history.state, "", "/");
  }
  // the main app calls this after it has read the link it was opened with (core.js)
  window.tvCleanAddress = clean;
  window.addEventListener("hashchange", function () { if (ready) setTimeout(clean, 0); });
  // other pages: every script has read the address by now
  if (!main) document.addEventListener("DOMContentLoaded", clean);
})();
