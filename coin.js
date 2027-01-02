/* The one TinVin coin. Every place that shows a coin uses it: COIN inside HTML. Never a coin emoji or another coin picture. */
(function () {
  var s = document.createElement("style");
  // :where() keeps these weak, so a page can still size its own coins
  s.textContent = ":where(.coin){display:inline-block;width:1.35em;height:1.35em;flex:none;border-radius:50%;background:url(coin.webp?v=1) center/cover;vertical-align:-.3em}";
  document.head.appendChild(s);
  window.COIN = '<i class="coin"></i>';
})();
