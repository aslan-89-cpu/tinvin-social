// Passkeys (sign in with Face ID / fingerprint). Always optional: the password keeps working.
// Used by the sign-in page and by Settings.
(function () {
  "use strict";
  var enc = function (buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  var dec = function (s) { return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), function (c) { return c.charCodeAt(0); }); };
  var supported = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create);
  var device = function () {
    var u = navigator.userAgent;
    return /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Mac/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : "Device";
  };
  // o = the server's answer to /api/passkeys/options. Returns what /api/passkeys saves.
  async function create(o) {
    var c = await navigator.credentials.create({ publicKey: {
      challenge: dec(o.challenge),
      rp: { id: o.rpId, name: "TinVin" },
      user: { id: dec(o.user.id), name: o.user.name, displayName: "@" + o.user.name },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      excludeCredentials: o.exclude.map(function (id) { return { type: "public-key", id: dec(id) }; }),
      authenticatorSelection: { residentKey: "required", requireResidentKey: true, userVerification: "required" },
      attestation: "none", timeout: 120000
    } });
    var r = c.response;
    return { id: c.id, name: device(), alg: r.getPublicKeyAlgorithm(), publicKey: enc(r.getPublicKey()),
      clientDataJSON: enc(r.clientDataJSON), authenticatorData: enc(r.getAuthenticatorData()) };
  }
  // o = the server's answer to /api/passkey/options. Returns what /api/passkey/login checks.
  async function get(o) {
    var c = await navigator.credentials.get({ publicKey: { challenge: dec(o.challenge), rpId: o.rpId, userVerification: "required", timeout: 120000 } });
    var r = c.response;
    return { id: c.id, clientDataJSON: enc(r.clientDataJSON), authenticatorData: enc(r.authenticatorData), signature: enc(r.signature) };
  }
  window.TVPK = { supported: supported, create: create, get: get };
})();
