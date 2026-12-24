/* TinVin LIVE tree: a golden 3D tree that grows with the host's likes and gifts, with viewers' names on its leaves.
   Drawn live by the phone's graphics chip (WebGL2, no library, no pictures to download).
   Light on phones: at most 30 pictures a second, fewer leaves and pixels on a slow phone.
   This file is only downloaded when a LIVE shows a tree. */
(function () {
  "use strict";

  // ---------- small maths ----------
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ---------- the shape of the tree (always the same tree for the same seed) ----------
  function shape(seed, leafShare) {
    var R = rng(seed), branches = [], leaves = [];
    function rnd(a, b) { return a + (b - a) * R(); }
    function rdir() { var z = rnd(-1, 1), a = rnd(0, 6.283), s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; }
    function branch(p0, dir, len, rad, depth, born, dur) {
      var n = [12, 9, 6, 4][depth], pts = [p0], d = norm(dir), p = p0;
      for (var i = 1; i <= n; i++) {
        d = norm(add(add(d, mul(rdir(), [0.09, 0.2, 0.27, 0.3][depth])), [0, [0.12, 0.085, 0.05, -0.01][depth], 0]));
        p = add(p, mul(d, len / n)); pts.push(p);
      }
      var b = { pts: pts, rad: rad, tip: depth === 0 ? 0.45 : 0.16, depth: depth, born: born, dur: dur };
      branches.push(b);
      return b;
    }
    function at(b, u) {
      var n = b.pts.length - 1, x = Math.min(n - 1e-4, u * n), i = x | 0, f = x - i;
      return { p: add(b.pts[i], mul(sub(b.pts[i + 1], b.pts[i]), f)), d: norm(sub(b.pts[i + 1], b.pts[i])) };
    }
    function side(d, a, spread) {
      var u = norm(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u);
      var s = add(mul(u, Math.cos(a)), mul(v, Math.sin(a)));
      return norm(add(mul(d, Math.cos(spread)), mul(s, Math.sin(spread))));
    }
    var trunk = branch([0, 0, 0], [0.04, 1, 0.02], 1.75, 0.25, 0, 0, 0.22);
    // roots that spread over the ground
    for (var r = 0; r < 7; r++) {
      var a = r * 0.9 + rnd(-0.25, 0.25), L = rnd(0.55, 0.95), pts = [];
      for (var k = 0; k <= 5; k++) { var u = k / 5; pts.push([Math.cos(a + u * rnd(-0.3, 0.3)) * (0.08 + L * u), 0.3 * Math.pow(1 - u, 2.2) - 0.03, Math.sin(a) * (0.08 + L * u)]); }
      branches.push({ pts: pts, rad: rnd(0.09, 0.13), tip: 0.1, depth: 2, born: 0, dur: 0.3, root: true });
    }
    var LIMBS = 8;
    for (var i = 0; i < LIMBS; i++) {
      var top = i === LIMBS - 1, u1 = top ? 1 : 0.55 + 0.45 * (i / (LIMBS - 1)), s1 = at(trunk, u1);
      var az = i * 2.399 + rnd(-0.2, 0.2), tilt = top ? 0.12 : rnd(0.85, 1.28) - 0.28 * (i / LIMBS);
      var d1 = norm([Math.cos(az) * Math.sin(tilt), Math.cos(tilt), Math.sin(az) * Math.sin(tilt) * 0.85]);
      var limb = branch(s1.p, d1, top ? 1.35 : rnd(1.35, 1.75), top ? 0.115 : rnd(0.095, 0.13), 1, 0.06 + i * 0.022, 0.3);
      for (var j = 0; j < 6; j++) {
        var u2 = j === 5 ? 1 : 0.28 + 0.72 * j / 5.5, s2 = at(limb, u2);
        var br = branch(s2.p, side(s2.d, j * 2.4 + rnd(0, 1), j === 5 ? 0.25 : rnd(0.7, 1.15)), rnd(0.62, 0.95) * (1.1 - u2 * 0.25), limb.rad * (1 - u2 * 0.55) * 0.62, 2, limb.born + u2 * limb.dur, 0.22);
        for (var m = 0; m < 4; m++) {
          var u3 = m === 3 ? 1 : 0.3 + 0.7 * m / 3.4, s3 = at(br, u3);
          var tw = branch(s3.p, side(s3.d, m * 2.4 + rnd(0, 1), m === 3 ? 0.3 : rnd(0.6, 1.2)), rnd(0.28, 0.48), 0.017, 3, br.born + u3 * br.dur, 0.14);
          // the leaves of this twig: a full little cloud around it
          var cnt = Math.round(30 * leafShare);
          for (var q = 0; q < cnt; q++) {
            var u4 = rnd(0.15, 1), s4 = at(tw, u4), off = mul(rdir(), rnd(0.04, 0.2));
            var lp = add(s4.p, off);
            var ax = norm(add(add(off, mul(s4.d, 0.1)), [0, -0.05, 0]));
            var nr = norm(add(rdir(), [0, 0.7, 0.45]));
            nr = norm(sub(nr, mul(ax, dot(nr, ax))));
            leaves.push({ p: lp, a: ax, n: nr, size: rnd(0.11, 0.17) / Math.sqrt(Math.max(0.55, leafShare)), born: Math.min(0.93, tw.born + u4 * tw.dur), tint: R(), ph: rnd(0, 6.283) });
          }
        }
      }
    }
    // how deep inside the crown a leaf sits (inner leaves are darker, which gives the crown its volume)
    var c = [0, 0, 0];
    leaves.forEach(function (l) { c = add(c, l.p); }); c = mul(c, 1 / leaves.length);
    var ex = 0, ey = 0;
    leaves.forEach(function (l) { ex = Math.max(ex, Math.hypot(l.p[0] - c[0], l.p[2] - c[2])); ey = Math.max(ey, Math.abs(l.p[1] - c[1])); });
    leaves.forEach(function (l) {
      var x = (l.p[0] - c[0]) / ex, y = (l.p[1] - c[1]) / ey, z = (l.p[2] - c[2]) / ex;
      l.ao = clamp(Math.sqrt(x * x + y * y + z * z) * 1.15 + y * 0.25);
    });
    return { branches: branches, leaves: leaves, center: c, rx: ex, top: c[1] + ey };
  }

  // ---------- wood mesh (rebuilt while the tree grows) ----------
  function wood(sh, g) {
    var pos = [], idx = [], thick = 0.3 + 0.7 * Math.pow(g, 0.8), base = 0;
    sh.branches.forEach(function (b) {
      var f = clamp((g - b.born) / b.dur);
      if (b.depth === 0) f = 0.35 + 0.65 * f;
      if (f <= 0.02) return;
      var sides = b.root ? 8 : [20, 10, 6, 4][b.depth], n = b.pts.length - 1, last = f * n, rings = Math.ceil(last - 1e-4);
      var nx = null, len = 0;
      for (var i = 0; i <= rings; i++) {
        var x = Math.min(i, last), k = Math.min(n - 1, x | 0), t = x - k;
        var p = add(b.pts[k], mul(sub(b.pts[k + 1], b.pts[k]), t));
        var d = norm(i === 0 ? sub(b.pts[1], b.pts[0]) : sub(b.pts[Math.min(n, k + 1)], b.pts[Math.max(0, k - (t < 0.5 ? 1 : 0))]));
        if (!nx) nx = norm(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
        nx = norm(sub(nx, mul(d, dot(nx, d))));
        var ny = cross(d, nx), u = x / n;
        var rad = b.rad * thick * (1 - (1 - b.tip) * u) * (1 - (1 - f) * 0.92 * (x / Math.max(last, 1e-3)));
        if (i) len += b.rad > 0.05 ? Math.hypot.apply(null, sub(p, prev)) : 0.1;
        var prev = p;
        for (var s = 0; s <= sides; s++) {
          var a = s / sides * 6.283185, dir = add(mul(nx, Math.cos(a)), mul(ny, Math.sin(a)));
          var r = rad;
          // the foot of the trunk is wide and uneven, like an old tree
          if (b.depth === 0) r *= 1 + Math.pow(1 - clamp(u * 3.2), 2) * (0.75 + 0.45 * Math.sin(a * 5 + 1) * Math.sin(a * 3)) + 0.07 * Math.sin(a * 7 + u * 9);
          pos.push(p[0] + dir[0] * r, p[1] + dir[1] * r, p[2] + dir[2] * r, dir[0], dir[1], dir[2], s / sides, len + b.born * 7, r);
        }
        if (i) for (var s2 = 0; s2 < sides; s2++) {
          var o = base + (i - 1) * (sides + 1) + s2, q = o + sides + 1;
          idx.push(o, o + 1, q, q, o + 1, q + 1);
        }
      }
      base += (rings + 1) * (sides + 1);
    });
    return { v: new Float32Array(pos), i: new Uint32Array(idx) };
  }

  // a low round mound under the tree, and blades of grass on it
  function ground(seed) {
    var R = rng(seed + 3), v = [], N = 40;
    function disc(rad, a) { return [Math.cos(a) * rad, -0.04 - Math.pow(rad / 1.35, 2) * 0.2, Math.sin(a) * rad]; }
    for (var ring = 0; ring < 6; ring++) for (var i = 0; i < N; i++) {
      var r0 = ring / 6 * 1.35, r1 = (ring + 1) / 6 * 1.35, a0 = i / N * 6.283185, a1 = (i + 1) / N * 6.283185;
      [[r0, a0], [r1, a0], [r1, a1], [r0, a0], [r1, a1], [r0, a1]].forEach(function (q) { var p = disc(q[0], q[1]); v.push(p[0], p[1], p[2], q[0] / 1.35, 0); });
    }
    var flat = v.length / 5;
    for (var g = 0; g < 1300; g++) {
      var rad = Math.sqrt(R()) * 1.28, a = R() * 6.283, p = disc(rad, a), h = 0.05 + R() * 0.13 * (1.3 - rad / 1.35), w = 0.012, lx = (R() - 0.5) * 0.09, lz = (R() - 0.5) * 0.09, fa = R() * 3.14;
      v.push(p[0] - Math.cos(fa) * w, p[1], p[2] - Math.sin(fa) * w, rad / 1.35, 0.01, p[0] + Math.cos(fa) * w, p[1], p[2] + Math.sin(fa) * w, rad / 1.35, 0.01, p[0] + lx, p[1] + h, p[2] + lz, rad / 1.35, 1);
    }
    return { v: new Float32Array(v), n: v.length / 5, flat: flat };
  }

  // ---------- shaders ----------
  var COMMON = "#version 300 es\nprecision highp float;\nuniform mat4 vp;uniform vec3 eye;uniform float t,g,wind;\n" +
    "vec3 sway(vec3 p){float k=clamp((p.y-.5)/3.2,0.,1.);k*=k;return p+vec3(sin(t*1.1+p.z*1.3+p.y*.7)*.055+sin(t*2.3+p.x*2.)*.018,sin(t*1.7+p.x*1.6)*.012,cos(t*.9+p.x*1.1)*.035)*k*wind;}\n";
  var LIGHT = "const vec3 SUN=normalize(vec3(.55,.7,.6));const vec3 BACK=normalize(vec3(-.5,.35,-.8));\n" +
    "vec3 tone(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}\n";

  var WOOD_VS = COMMON + "layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 uvr;out vec3 W,N,U;\n" +
    "void main(){vec3 w=sway(p);W=w;N=n;U=uvr;gl_Position=vp*vec4(w,1.);}";
  var WOOD_FS = "#version 300 es\nprecision highp float;uniform vec3 eye;uniform float t,g;in vec3 W,N,U;out vec4 o;\n" + LIGHT +
    "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n" +
    // noise that joins up around the trunk
    "float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,per),b=mod(i.x+1.,per);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);}\n" +
    "float bark(vec2 q){float w=vn(q*vec2(6.,2.),6.)*1.6;float r=abs(vn(vec2(q.x*14.+w,q.y*2.6),14.)*2.-1.);float f=vn(q*vec2(40.,17.),40.);return smoothstep(0.,.55,r)*.8+f*.2;}\n" +
    "void main(){vec2 q=vec2(U.x,U.y);float b=bark(q);vec3 n=normalize(N);\n" +
    " vec3 dpx=dFdx(W),dpy=dFdy(W);vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);\n" +
    " float amp=min(U.z,.12)*.55;vec3 bn=normalize(abs(det)*n-sign(det)*(dFdx(b)*r1+dFdy(b)*r2)*amp);\n" +
    " vec3 base=mix(vec3(.012,.007,.004),vec3(.16,.095,.048),b);\n" +
    " float dif=max(dot(bn,SUN),0.),rim=pow(1.-max(dot(bn,normalize(eye-W)),0.),3.);\n" +
    // a little gold light runs in the deep cracks of the bark
    " float vein=smoothstep(.22,.0,b)*smoothstep(.55,.85,vn(q*vec2(8.,1.4)-vec2(0.,t*.5),8.));\n" +
    " float crown=mix(1.,.5,smoothstep(1.3,2.6,W.y));\n" +
    " vec3 c=base*(vec3(.16,.13,.14)+vec3(1.7,1.25,.75)*dif*crown)+vec3(1.,.62,.18)*rim*.33+vec3(1.,.58,.12)*vein*(.4+.9*g);\n" +
    " c+=base*vec3(1.6,.9,.25)*max(-bn.y,0.)*.8;\n" +
    " o=vec4(tone(c),1.);}";

  var LEAF_VS = COMMON + "layout(location=0)in vec2 q;layout(location=1)in vec4 P;layout(location=2)in vec4 A;layout(location=3)in vec4 B;layout(location=4)in float born;\n" +
    "out vec3 W,N;out vec2 uv;out float tint,ao,young;\n" +
    "void main(){float s=smoothstep(born,born+.045,g);vec3 a=A.xyz,n=B.xyz;\n" +
    " float ph=A.w;float fl=sin(t*(2.2+fract(ph)*1.5)+ph)*.22*wind;\n" +
    " vec3 sd=cross(n,a);sd=sd*cos(fl)+n*sin(fl);vec3 nn=normalize(cross(a,sd));\n" +
    " float cup=abs(q.x)*.28-q.y*q.y*.16;\n" +
    " vec3 w=sway(P.xyz)+(sd*q.x*.72+a*q.y+nn*cup)*P.w*s;\n" +
    " W=w;N=nn;uv=vec2(q.x*.5+.5,q.y);tint=B.w;ao=fract(ph*.15915)*0.+born*0.;young=1.-smoothstep(born,born+.12,g);\n" +
    " gl_Position=vp*vec4(w,1.);}";
  // ao is sent with the tint: tint = floor(B.w*1000) holds colour, the rest holds depth in the crown
  LEAF_VS = LEAF_VS.replace("tint=B.w;ao=fract(ph*.15915)*0.+born*0.;", "tint=floor(B.w)/100.;ao=fract(B.w)*1.01;");
  var LEAF_FS = "#version 300 es\nprecision highp float;uniform vec3 eye;uniform float t;uniform sampler2D tex;in vec3 W,N;in vec2 uv;in float tint,ao,young;out vec4 o;\n" + LIGHT +
    "void main(){vec4 x=texture(tex,uv);if(x.a<.35)discard;\n" +
    " vec3 v=normalize(eye-W),n=normalize(N);if(dot(n,v)<0.)n=-n;\n" +
    " vec3 c=mix(vec3(.34,.12,.005),vec3(.95,.52,.04),smoothstep(0.,.62,tint));c=mix(c,vec3(1.,.74,.24),smoothstep(.68,1.,tint));\n" +
    " float dif=max(dot(n,SUN),0.);float trans=pow(max(dot(-v,BACK),0.),3.)+max(dot(-n,BACK),0.)*.5;\n" +
    " float spec=pow(max(dot(reflect(-SUN,n),v),0.),22.);\n" +
    " float shade=mix(.07,1.,ao*ao*ao);shade*=mix(.45,1.,smoothstep(1.3,3.4,W.y+dot(W.xz,SUN.xz)*.6));\n" +
    " vec3 col=c*x.r*(.18+.95*dif+.16*max(n.y,0.))*shade;\n" +
    " col+=c*vec3(1.,.8,.4)*trans*(.15+.5*ao*ao);\n" +
    " col+=vec3(1.,.9,.6)*spec*.8*ao*ao;\n" +
    // now and then one leaf catches the light
    " float tw=pow(max(sin(t*1.3+tint*97.+W.x*9.),0.),60.);col+=vec3(1.,.85,.45)*tw*1.6*ao;\n" +
    " col+=vec3(.55,1.,.25)*young*.1;\n" +
    " o=vec4(tone(col),x.a);}";

  var GND_VS = COMMON + "layout(location=0)in vec3 p;layout(location=1)in vec2 k;out vec3 W;out vec2 K;\n" +
    "void main(){vec3 w=p;if(k.y>.5)w.x+=sin(t*1.8+p.z*7.+p.x*5.)*.018;W=w;K=k;gl_Position=vp*vec4(w,1.);}";
  var GND_FS = "#version 300 es\nprecision highp float;in vec3 W;in vec2 K;out vec4 o;\n" + LIGHT +
    "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n" +
    "float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n" +
    "void main(){float n=vn(W.xz*9.)*.6+vn(W.xz*31.)*.4;float near=exp(-dot(W.xz,W.xz)*2.2);\n" +
    " vec3 c=mix(vec3(.01,.007,.003),vec3(.085,.056,.016),n)+vec3(.3,.17,.03)*near*.35;\n" +
    " if(K.y>0.)c=mix(vec3(.045,.028,.004),vec3(.75,.48,.07),K.y*K.y)*(.5+n)*(1.-K.x*.5);\n" +
    " float a=1.-smoothstep(.62,1.,K.x+(n-.5)*.25);if(a<.02)discard;o=vec4(tone(c),a);}";

  // soft points: falling leaves, fireflies, sparkles
  var PT_VS = "#version 300 es\nprecision highp float;uniform mat4 vp;uniform float px;layout(location=0)in vec4 p;layout(location=1)in vec4 c;out vec4 C;out float spin;\n" +
    "void main(){gl_Position=vp*vec4(p.xyz,1.);gl_PointSize=clamp(p.w*px/gl_Position.w,1.,96.);C=c;spin=p.x*3.+p.y*5.;}";
  var PT_FS = "#version 300 es\nprecision highp float;uniform float leaf;uniform sampler2D tex;in vec4 C;in float spin;out vec4 o;\n" +
    "void main(){vec2 q=gl_PointCoord-.5;\n" +
    " if(leaf>.5){float s=sin(spin),k=cos(spin);q=mat2(k,s,-s,k)*q;q.x/=.35+.65*abs(cos(spin*1.7));vec4 x=texture(tex,vec2(q.x*1.3+.5,q.y*1.15+.5));if(x.a<.4||abs(q.x)>.5)discard;o=vec4(C.rgb*x.r,C.a);o.rgb*=o.a;return;}\n" +
    " float d=length(q)*2.;float a=(exp(-d*d*14.)+exp(-d*d*3.)*.35)*(1.-smoothstep(.75,1.,d))*C.a;o=vec4(C.rgb*a,a*.6);}";

  var QUAD_VS = "#version 300 es\nlayout(location=0)in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var BRIGHT_FS = "#version 300 es\nprecision highp float;uniform sampler2D tex;uniform vec2 px;in vec2 uv;out vec4 o;\n" +
    "void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec4 c=texture(tex,uv+px*vec2(float(i%2)-.5,float(i/2)-.5)*2.);float l=max(c.r,max(c.g,c.b));s+=c.rgb*smoothstep(.72,1.,l);}o=vec4(s*.25,1.);}";
  var BLUR_FS = "#version 300 es\nprecision highp float;uniform sampler2D tex;uniform vec2 px;in vec2 uv;out vec4 o;\n" +
    "void main(){vec3 s=texture(tex,uv).rgb*.227;s+=(texture(tex,uv+px*1.385).rgb+texture(tex,uv-px*1.385).rgb)*.316;s+=(texture(tex,uv+px*3.231).rgb+texture(tex,uv-px*3.231).rgb)*.07;o=vec4(s,1.);}";
  var OUT_FS = "#version 300 es\nprecision highp float;uniform sampler2D tex,glowA,glowB;in vec2 uv;out vec4 o;\n" +
    "void main(){vec4 c=texture(tex,uv);vec3 gl=texture(glowA,uv).rgb*.4+texture(glowB,uv).rgb*.55;gl*=vec3(1.,.86,.55);\n" +
    " vec3 rgb=c.rgb+gl*(1.-c.rgb*.6);float a=clamp(max(c.a,max(gl.r,gl.g)*.8),0.,1.);o=vec4(min(rgb,vec3(1.)),a);}";

  // one golden leaf, drawn once: shape, middle vein and side veins
  function leafPicture() {
    var c = document.createElement("canvas"); c.width = c.height = 128;
    var x = c.getContext("2d");
    x.beginPath(); x.moveTo(64, 126);
    x.bezierCurveTo(8, 100, 6, 52, 64, 2); x.bezierCurveTo(122, 52, 120, 100, 64, 126); x.closePath();
    var gr = x.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, "#d8d8d8"); gr.addColorStop(0.48, "#f4f4f4"); gr.addColorStop(0.52, "#c4c4c4"); gr.addColorStop(1, "#e2e2e2");
    x.fillStyle = gr; x.fill();
    x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 126); x.lineTo(64, 8); x.stroke();
    x.lineWidth = 1.6; x.strokeStyle = "rgba(120,120,120,.75)";
    for (var i = 0; i < 5; i++) { var y = 30 + i * 18; [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(64, y + 10); x.quadraticCurveTo(64 + s * 16, y, 64 + s * 36, y - 14); x.stroke(); }); }
    return c;
  }

  // ---------- the tree on the screen ----------
  function create(canvas, opts) {
    opts = opts || {};
    var gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return null;
    var share = opts.share || 1;
    var sh = shape(opts.seed || 7, share);
    var labels = opts.labels || null, lx = labels && labels.getContext("2d");

    function prog(vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
        var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
        gl.attachShader(p, o);
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
      return { p: p, u: u };
    }
    var gnd = ground(opts.seed || 7), P = {}, buf = {}, vao = {}, leafTex, woodCount = 0, woodG = -1, fbo = null, W = 0, H = 0;

    function buffer(data, target) { var b = gl.createBuffer(); gl.bindBuffer(target || gl.ARRAY_BUFFER, b); gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }
    function attr(loc, size, stride, off, div) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(loc, div); }

    var LS = 13, leafData = new Float32Array(sh.leaves.length * LS);
    sh.leaves.forEach(function (l, i) {
      leafData.set([l.p[0], l.p[1], l.p[2], l.size, l.a[0], l.a[1], l.a[2], l.ph, l.n[0], l.n[1], l.n[2], Math.floor(l.tint * 100) + Math.min(0.99, l.ao), l.born], i * LS);
    });

    var NF = 46, NL = 26, fly = new Float32Array(NF * 8), fall = new Float32Array(NL * 8), BURST = 60, burst = new Float32Array(BURST * 8), burstT = -99;
    var R2 = rng(99), seeds = [];
    for (var i = 0; i < 160; i++) seeds.push([R2(), R2(), R2(), R2()]);

    function setup() {
      P.wood = prog(WOOD_VS, WOOD_FS); P.leaf = prog(LEAF_VS, LEAF_FS); P.pt = prog(PT_VS, PT_FS);
      P.bright = prog(QUAD_VS, BRIGHT_FS); P.blur = prog(QUAD_VS, BLUR_FS); P.out = prog(QUAD_VS, OUT_FS);
      vao.wood = gl.createVertexArray(); gl.bindVertexArray(vao.wood);
      buf.wv = buffer(new Float32Array(9)); attr(0, 3, 9, 0); attr(1, 3, 9, 3); attr(2, 3, 9, 6);
      buf.wi = buffer(new Uint32Array(3), gl.ELEMENT_ARRAY_BUFFER);
      P.gnd = prog(GND_VS, GND_FS);
      vao.gnd = gl.createVertexArray(); gl.bindVertexArray(vao.gnd); buffer(gnd.v); attr(0, 3, 5, 0); attr(1, 2, 5, 3);
      vao.leaf = gl.createVertexArray(); gl.bindVertexArray(vao.leaf);
      buffer(new Float32Array([0, 0, -1, 0.3, 0, 0.45, 0, 0, 1, 0.3, 0, 0.45, -1, 0.3, -1, 0.72, 0, 0.45, 1, 0.3, 0, 0.45, 1, 0.72, -1, 0.72, 0, 1, 0, 0.45, 1, 0.72, 0, 0.45, 0, 1])); attr(0, 2, 2, 0);
      buffer(leafData); attr(1, 4, LS, 0, 1); attr(2, 4, LS, 4, 1); attr(3, 4, LS, 8, 1); attr(4, 1, LS, 12, 1);
      ["fly", "fall", "burst"].forEach(function (k) {
        vao[k] = gl.createVertexArray(); gl.bindVertexArray(vao[k]);
        buf[k] = buffer(k === "fly" ? fly : k === "fall" ? fall : burst); attr(0, 4, 8, 0); attr(1, 4, 8, 4);
      });
      vao.quad = gl.createVertexArray(); gl.bindVertexArray(vao.quad); buffer(new Float32Array([-1, -1, 3, -1, -1, 3])); attr(0, 2, 2, 0);
      gl.bindVertexArray(null);
      leafTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, leafTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, leafPicture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      woodG = -1; fbo = null; W = 0;
    }

    function target(w, h, msaa) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); });
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      var o = { f: f, t: t, w: w, h: h, rb: [] };
      if (msaa) {
        var m = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, m);
        var n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
        [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(function (a) {
          var rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, a[0], w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a[1], gl.RENDERBUFFER, rb); o.rb.push(rb);
        });
        o.m = m;
      }
      return o;
    }
    function size(w, h) {
      if (w === W && h === H) return;
      if (fbo) Object.keys(fbo).forEach(function (k) { var o = fbo[k]; gl.deleteFramebuffer(o.f); gl.deleteTexture(o.t); if (o.m) gl.deleteFramebuffer(o.m); o.rb.forEach(function (r) { gl.deleteRenderbuffer(r); }); });
      W = w; H = h; canvas.width = w; canvas.height = h;
      var q = function (n) { return Math.max(2, Math.round(n)); };
      fbo = { main: target(w, h, true), a: target(q(w / 4), q(h / 4)), a2: target(q(w / 4), q(h / 4)), b: target(q(w / 10), q(h / 10)), b2: target(q(w / 10), q(h / 10)) };
    }

    var st = { g: opts.g != null ? opts.g : 0.5, goal: null, yaw: 0, pitch: 0.06, zoom: 1, names: [], t: 0 };
    st.goal = st.g;

    // ----- camera -----
    function camera(aspect, gNow) {
      var fov = 0.62, f = 1 / Math.tan(fov / 2);
      // the camera steps back only a little as the tree grows, so you see it getting bigger
      var tall = (sh.top + 0.35) * (0.66 + 0.34 * gNow), wide = (sh.rx * 2 + 0.3) * (0.66 + 0.34 * gNow);
      var dist = Math.max(tall / 2 * f, wide / 2 * f / aspect) * 1.04 / st.zoom;
      var at = [0, tall / 2 - 0.12, 0];
      var cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      var eye = [at[0] + sy * cp * dist, at[1] + sp * dist, at[2] + cy * cp * dist];
      var z = norm(sub(eye, at)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
      var V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
      var near = 0.3, far = 60, Pm = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
      var m = new Float32Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) m[c * 4 + r] = Pm[r] * V[c * 4] + Pm[4 + r] * V[c * 4 + 1] + Pm[8 + r] * V[c * 4 + 2] + Pm[12 + r] * V[c * 4 + 3];
      return { vp: m, eye: eye, f: f };
    }

    // ----- moving little things -----
    function particles(t, gNow) {
      var rx = sh.rx * (0.45 + 0.55 * gNow), top = sh.top * (0.45 + 0.55 * gNow);
      for (var i = 0; i < NF; i++) {
        var s = seeds[i], a = s[0] * 6.283 + t * (0.08 + s[1] * 0.14) * (i % 2 ? 1 : -1), r = rx * (0.35 + s[2] * 0.85);
        var y = 0.15 + ((s[3] + t * (0.015 + s[1] * 0.025)) % 1) * (top + 0.3);
        fly.set([Math.cos(a) * r, y + Math.sin(t * 1.7 + i) * 0.06, Math.sin(a) * r * 0.8, 0.09 + s[2] * 0.09, 1, 0.78 + s[1] * 0.16, 0.34, (0.25 + 0.75 * Math.max(0, Math.sin(t * (1 + s[3] * 2) + i * 3))) * Math.min(1, y * 2)], i * 8);
      }
      var n = gNow > 0.2 ? NL : 0;
      for (var j = 0; j < NL; j++) {
        var d = seeds[60 + j], u = (d[0] + t * (0.05 + d[1] * 0.045)) % 1, a2 = d[2] * 6.283, r2 = rx * (0.25 + 0.7 * d[3]);
        fall.set([Math.cos(a2) * r2 + Math.sin(t * 1.4 + j) * 0.22 + u * 0.35, (top - 0.9) * (1 - u) + 0.04, Math.sin(a2) * r2 * 0.8 + Math.cos(t * 1.1 + j) * 0.14, j < n ? 0.13 : 0, 0.98, 0.66 + d[1] * 0.2, 0.14, Math.min(1, u * 6) * Math.min(1, (1 - u) * 5)], j * 8);
      }
      var age = t - burstT;
      for (var k = 0; k < BURST; k++) {
        var e = seeds[90 + (k % 60)], a3 = e[0] * 6.283, el = (e[1] - 0.35) * 2.2, v = 1.2 + e[2] * 1.8, tr = 1 - Math.exp(-age * 2.2);
        var on = age >= 0 && age < 2.2;
        burst.set([Math.cos(a3) * Math.cos(el) * v * tr, sh.center[1] * (0.45 + 0.55 * gNow) + Math.sin(el) * v * tr - age * age * 0.12, Math.sin(a3) * Math.cos(el) * v * tr, on ? 0.12 + e[3] * 0.14 : 0, 1, 0.85, 0.45, on ? Math.max(0, 1 - age / 2.2) : 0], k * 8);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.fly); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fly);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.fall); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fall);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.burst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, burst);
    }

    function pass(p, to, texs, set) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null);
      gl.viewport(0, 0, to ? to.w : W, to ? to.h : H);
      gl.useProgram(p.p);
      texs.forEach(function (t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u[i === 0 ? (p.u.glowA ? "tex" : "tex") : i === 1 ? "glowA" : "glowB"], i); });
      if (set) set(p.u);
      gl.bindVertexArray(vao.quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
    }

    function draw(t, w, h) {
      size(w, h);
      var dt = Math.min(0.1, Math.max(0, t - st.t)); st.t = t;
      st.g += (st.goal - st.g) * Math.min(1, dt * 1.6);
      var gNow = st.g, age = 0.56 + 0.44 * gNow, s = 0.34 + 0.66 * gNow;
      if (woodG < 0 || Math.abs(age - woodG) > 0.002) {
        var m = wood(sh, age);
        gl.bindVertexArray(vao.wood);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf.wv); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.wi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.DYNAMIC_DRAW);
        woodCount = m.i.length; woodG = age;
      }
      var cam = camera(w / h, gNow);
      var vpS = new Float32Array(cam.vp);                          // the whole tree, drawn at its size for this age
      for (var i = 0; i < 12; i++) vpS[i] *= s;
      var eyeS = [cam.eye[0] / s, cam.eye[1] / s, cam.eye[2] / s];
      particles(t, gNow);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.main.m);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      function common(p) {
        gl.useProgram(p.p);
        gl.uniformMatrix4fv(p.u.vp, false, p === P.pt ? cam.vp : vpS);
        if (p.u.eye) gl.uniform3fv(p.u.eye, eyeS);
        if (p.u.t) gl.uniform1f(p.u.t, t);
        if (p.u.g) gl.uniform1f(p.u.g, age);
        if (p.u.wind) gl.uniform1f(p.u.wind, 1);
      }
      common(P.gnd); gl.bindVertexArray(vao.gnd); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.drawArrays(gl.TRIANGLES, 0, gnd.n); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      common(P.wood); gl.bindVertexArray(vao.wood); gl.drawElements(gl.TRIANGLES, woodCount, gl.UNSIGNED_INT, 0);
      common(P.leaf);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, leafTex); gl.uniform1i(P.leaf.u.tex, 0);
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.bindVertexArray(vao.leaf); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, sh.leaves.length);
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);

      common(P.pt);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.uniform1i(P.pt.u.tex, 0); gl.uniform1f(P.pt.u.px, H * cam.f / 2);
      gl.uniform1f(P.pt.u.leaf, 1); gl.bindVertexArray(vao.fall); gl.drawArrays(gl.POINTS, 0, NL);
      gl.uniform1f(P.pt.u.leaf, 0); gl.bindVertexArray(vao.fly); gl.drawArrays(gl.POINTS, 0, NF);
      gl.bindVertexArray(vao.burst); gl.drawArrays(gl.POINTS, 0, BURST);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo.main.m); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo.main.f);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      var blur = function (src, tmp) {
        pass(P.blur, tmp, [src.t], function (u) { gl.uniform2f(u.px, 1 / src.w, 0); });
        pass(P.blur, src, [tmp.t], function (u) { gl.uniform2f(u.px, 0, 1 / src.h); });
      };
      pass(P.bright, fbo.a, [fbo.main.t], function (u) { gl.uniform2f(u.px, 1 / W, 1 / H); });
      pass(P.bright, fbo.b, [fbo.a.t], function (u) { gl.uniform2f(u.px, 1 / fbo.a.w, 1 / fbo.a.h); });
      blur(fbo.a, fbo.a2); blur(fbo.b, fbo.b2); blur(fbo.b, fbo.b2);
      pass(P.out, null, [fbo.main.t, fbo.a.t, fbo.b.t]);
      if (lx) drawNames({ vp: vpS, eye: eyeS }, age);
    }

    // ----- names on leaves: a golden leaf with the viewer's name, hanging on the crown -----
    var spots = (function () {
      var out = [], R = rng(5), pool = sh.leaves.filter(function (l) { return l.ao > 0.72 && l.born < 0.8; });
      for (var tries = 0; tries < 6000 && out.length < 40 && pool.length; tries++) {
        var l = pool[(R() * pool.length) | 0];
        if (out.every(function (o) { return Math.hypot(o.p[0] - l.p[0], o.p[1] - l.p[1], o.p[2] - l.p[2]) > 0.55; })) out.push(l);
      }
      return out;
    })();
    function drawNames(cam, gNow) {
      var lw = labels.width, lh = labels.height, m = cam.vp, list = [], drawn = [];
      lx.clearRect(0, 0, lw, lh);
      var k = lw / 390;
      st.names.slice(0, spots.length).forEach(function (nm, i) {
        var s = spots[i];
        if (s.born > gNow) s = { p: [s.p[0] * 0.3, sh.center[1] * 0.6, s.p[2] * 0.3], born: 0 };
        var p = s.p, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
        var dx = cam.eye[0], dz = cam.eye[2], front = (p[0] * dx + p[2] * dz) / (Math.hypot(dx, dz) || 1) / sh.rx;
        list.push({ x: ((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * lw, y: (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5) * lh, f: front, n: nm, i: i });
      });
      list.sort(function (a, b) { return b.f - a.f; });
      list.forEach(function (o) {
        var alpha = clamp((o.f + 0.05) * 6); if (alpha <= 0.02) return;
        lx.font = "800 " + (11.5 * k) + "px system-ui,-apple-system,sans-serif";
        var nm = String(o.n); if (nm.length > 14) nm = nm.slice(0, 13) + "…";
        var w = lx.measureText(nm).width + 26 * k, h = 22 * k, x = o.x - w / 2, y = o.y - h / 2 + Math.sin(st.t * 1.6 + o.i * 1.7) * 2 * k;
        if (x < 2) x = 2; if (x + w > lw - 2) x = lw - 2 - w;
        if (drawn.some(function (d) { return x < d[0] + d[2] + 3 * k && x + w + 3 * k > d[0] && y < d[1] + h + 3 * k && y + h + 3 * k > d[1]; })) return;
        drawn.push([x, y, w]);
        lx.globalAlpha = alpha;
        lx.beginPath();                                    // the outline of a leaf, pointed at both ends
        lx.moveTo(x - 4 * k, y + h / 2);
        lx.bezierCurveTo(x + w * 0.16, y - h * 0.34, x + w * 0.78, y - h * 0.3, x + w + 6 * k, y + h / 2);
        lx.bezierCurveTo(x + w * 0.78, y + h * 1.3, x + w * 0.16, y + h * 1.34, x - 4 * k, y + h / 2);
        var gr = lx.createLinearGradient(x, y, x + w * 0.3, y + h);
        gr.addColorStop(0, "#fff6cf"); gr.addColorStop(0.5, "#f0c75a"); gr.addColorStop(1, "#b98416");
        lx.shadowColor = "rgba(255,196,60,.85)"; lx.shadowBlur = 10 * k; lx.fillStyle = gr; lx.fill();
        lx.shadowBlur = 0; lx.lineWidth = 1 * k; lx.strokeStyle = "rgba(255,250,220,.9)"; lx.stroke();
        lx.fillStyle = "#2a1a02"; lx.textAlign = "center"; lx.textBaseline = "middle"; lx.fillText(nm, x + w / 2, y + h / 2 + 0.5 * k);
        lx.globalAlpha = 1;
      });
    }

    setup();
    return {
      draw: draw,
      grow: function (g, now) { st.goal = clamp(g); if (now) { st.g = st.goal; woodG = -1; } },
      names: function (list) { st.names = list || []; },
      turn: function (yaw, pitch) { st.yaw = yaw; if (pitch != null) st.pitch = pitch; },
      zoom: function (z) { st.zoom = z; },
      burst: function (t) { burstT = t; },
      restore: setup,
      state: st,
      leafCount: sh.leaves.length
    };
  }

  // ---------- the tree inside a LIVE: a small tree on the left, tap it to see it big ----------
  var CSS = "#tvTree{position:fixed;left:2px;top:calc(env(safe-area-inset-top,0px) + 92px);width:46vw;max-width:200px;height:230px;z-index:3;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:width .3s,height .3s}" +
    "#tvTree.small{width:30vw;max-width:130px;height:150px}#tvTree canvas{position:absolute;left:0;top:0;width:100%;height:100%;-webkit-mask-image:radial-gradient(closest-side,#000 82%,transparent 100%);mask-image:radial-gradient(closest-side,#000 82%,transparent 100%)}" +
    "#tvTree .tag{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:99px;font:800 11px system-ui,-apple-system,sans-serif;color:#ffe9a8;background:rgba(10,7,2,.62);border:1px solid rgba(232,195,106,.45)}" +
    "#tvTree .new{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;padding:4px 10px;border-radius:99px;font:800 11px system-ui,-apple-system,sans-serif;color:#2a1a02;background:linear-gradient(135deg,#fff3c4,#e8bd4f);opacity:0;transition:opacity .4s}" +
    "#tvTree .new.on{opacity:1}" +
    "#tvTreeBig{position:fixed;inset:0;z-index:19;background:radial-gradient(90% 60% at 50% 45%,#241a0b,#07060a 75%);touch-action:none;color:#fff;font-family:system-ui,-apple-system,sans-serif}" +
    "#tvTreeBig canvas{position:absolute;left:0;top:0;width:100%;height:100%}" +
    "#tvTreeBig .hd{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 14px);text-align:center;pointer-events:none;z-index:1}" +
    "#tvTreeBig h3{margin:0;font-size:20px;font-weight:900;color:#ffe9a8;text-shadow:0 2px 14px rgba(232,180,60,.6)}#tvTreeBig .sub2{margin-top:4px;font-size:12.5px;font-weight:700;color:rgba(255,255,255,.75)}" +
    "#tvTreeBig .bar{width:180px;height:6px;margin:9px auto 0;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}#tvTreeBig .bar i{display:block;height:100%;background:linear-gradient(90deg,#b8891f,#ffe9a8);transition:width .6s}" +
    "#tvTreeBig .x{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:2;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:17px}" +
    "#tvTreeBig .ft{position:absolute;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);text-align:center;z-index:1;font-size:13px;font-weight:700;color:rgba(255,233,168,.85)}" +
    "#tvTreeBig .ft button{display:block;margin:10px auto 0;border:1px solid rgba(232,195,106,.5);background:rgba(0,0,0,.4);color:#ffe9a8;border-radius:99px;padding:8px 18px;font-weight:800;font-size:13px}";

  // likes and gift coins of all the host's LIVEs -> how grown the tree is (0..1)
  function growth(likes, gifts) { return Math.min(1, Math.log(1 + ((+likes || 0) + (+gifts || 0) * 20) / 200) / Math.log(501)); }

  var L = null;   // the tree of the LIVE that is open
  // o: {load: () -> Promise of the server answer, tr: translate, host: true/false, hide: () -> the host takes the tree away}
  function show(o) {
    if (L) return true;
    if (!document.getElementById("tvTreeCss")) { var st = document.createElement("style"); st.id = "tvTreeCss"; st.textContent = CSS; document.head.appendChild(st); }
    var cv = document.createElement("canvas"), lb = document.createElement("canvas"), tree;
    var slow = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    try { tree = create(cv, { labels: lb, share: slow ? 0.55 : 1, g: 0 }); } catch (e) { tree = null; }
    if (!tree) return false;                                        // an old phone without WebGL2: the LIVE goes on without the tree
    var box = document.createElement("div"); box.id = "tvTree";
    box.innerHTML = '<div class="new"></div><div class="tag"></div>';
    box.insertBefore(cv, box.firstChild);
    document.body.appendChild(box);
    L = { o: o, tree: tree, cv: cv, lb: lb, box: box, big: null, data: null, first: true, raf: 0, last: 0, start: performance.now(), yaw: 0, spin: true };
    box.onclick = function (e) { e.stopPropagation(); open(); };
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); L && (L.lost = true); });
    cv.addEventListener("webglcontextrestored", function () { if (L) { L.tree.restore(); L.lost = false; } });
    L.every = setInterval(refresh, 9000);
    refresh();
    loop();
    return true;
  }
  function hide() {
    if (!L) return;
    close(); cancelAnimationFrame(L.raf); clearInterval(L.every); clearTimeout(L.newT); L.box.remove();
    var x = L.cv.getContext("webgl2"), lose = x && x.getExtension("WEBGL_lose_context");
    L = null;
    if (lose) lose.loseContext();
  }
  function refresh() {
    var me = L; if (!me || document.hidden) return;
    me.o.load().then(function (d) {
      if (L !== me || !d) return;
      var old = me.data; me.data = d;
      me.tree.grow(growth(d.likes, d.gifts), false);
      var now = (performance.now() - me.start) / 1000;
      if (old && d.gifts > old.gifts) me.tree.burst(now);
      if (old && d.leaves > old.leaves) {                           // someone new got a leaf
        var fresh = (d.names || []).filter(function (n) { return (old.names || []).indexOf(n) < 0; })[0];
        if (fresh) {
          var el = me.box.querySelector(".new"); el.textContent = "🍃 " + fresh; el.classList.add("on");
          clearTimeout(me.newT); me.newT = setTimeout(function () { el.classList.remove("on"); }, 3500);
        }
      }
      text();
    }).catch(function () {});
  }
  function text() {
    var d = L.data; if (!d) return;
    var g = growth(d.likes, d.gifts), lv = 1 + Math.floor(g * 9.999), tr = L.o.tr;
    L.box.querySelector(".tag").textContent = "🌳 " + tr("level") + " " + lv;
    if (!L.big) return;
    L.big.querySelector(".sub2").textContent = tr("level") + " " + lv + "  ·  🍃 " + d.leaves + "  ·  ♥ " + d.likes;
    L.big.querySelector(".bar i").style.width = Math.round(g >= 1 ? 100 : (g * 9.999 % 1) * 100) + "%";
  }
  function open() {
    if (!L || L.big) return;
    var tr = L.o.tr, b = document.createElement("div"); b.id = "tvTreeBig";
    b.innerHTML = '<div class="hd"><h3></h3><div class="sub2"></div><div class="bar"><i></i></div></div><button type="button" class="x">✕</button><div class="ft"><span></span></div>';
    b.querySelector("h3").textContent = "🌳 " + tr("title");
    b.querySelector(".ft span").textContent = tr("how");
    b.insertBefore(L.lb, b.firstChild); b.insertBefore(L.cv, b.firstChild);
    if (L.o.host) {
      var off = document.createElement("button"); off.type = "button"; off.textContent = tr("hide");
      off.onclick = function (e) { e.stopPropagation(); L.o.hide(); };
      b.querySelector(".ft").appendChild(off);
    }
    document.body.appendChild(b);
    L.big = b; L.yaw = 0; L.spin = true; L.box.style.visibility = "hidden";
    // a finger turns the tree around
    var x0 = null;
    b.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; x0 = e.clientX; L.spin = false; b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", function (e) { if (x0 === null) return; L.yaw -= (e.clientX - x0) * 0.01; x0 = e.clientX; });
    b.addEventListener("pointerup", function () { x0 = null; });
    b.addEventListener("pointercancel", function () { x0 = null; });
    b.querySelector(".x").onclick = close;
    ["click", "touchstart", "touchend"].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); }); });
    text();
  }
  function close() {
    if (!L || !L.big) return;
    L.box.insertBefore(L.cv, L.box.firstChild);
    L.big.remove(); L.big = null; L.box.style.visibility = L.tucked ? "hidden" : "";
    L.tree.turn(0); L.tree.zoom(1);
  }
  // one picture of the LIVE tree at time t (seconds)
  function frame(t) {
    var big = !!L.big, w = L.cv.clientWidth, h = L.cv.clientHeight;
    if (!w || !h) return;
    var k = Math.min(window.devicePixelRatio || 1, big ? 1.6 : 1.75) * (L.weak ? 0.7 : 1);
    if (big) {
      if (L.spin) L.yaw = Math.sin(t * 0.25) * 0.7;
      L.tree.turn(L.yaw); L.tree.zoom(0.94);
      var lw = Math.round(w * k), lh = Math.round(h * k);
      if (L.lb.width !== lw || L.lb.height !== lh) { L.lb.width = lw; L.lb.height = lh; }
      L.tree.names((L.data && L.data.names) || []);
    } else {
      L.tree.turn(Math.sin(t * 0.2) * 0.25); L.tree.zoom(1.02); L.tree.names([]);
    }
    L.tree.draw(t, Math.round(w * k), Math.round(h * k));
  }
  function loop() {
    if (!L) return;
    L.raf = requestAnimationFrame(loop);
    if (L.manual || L.lost || document.hidden) return;
    var now = performance.now();
    if (now - L.last < 32) return;
    // a phone that cannot keep up gets a smaller picture
    if (L.last && now - L.last > 70) { if (++L.lag > 45) L.weak = true; } else L.lag = 0;
    L.last = now;
    frame((now - L.start) / 1000);
  }

  window.TVTREE = {
    create: create, growth: growth, show: show, hide: hide, open: open, close: close, refresh: refresh,
    tuck: function (on) { if (L) { L.tucked = !!on; if (!L.big) L.box.style.visibility = on ? "hidden" : ""; } },
    compact: function (on) { if (L) L.box.classList.toggle("small", !!on); },
    // for making a video: the pictures are drawn one by one
    manual: function () { if (L) L.manual = true; return L; },
    frame: function (t) { if (L) frame(t); }
  };
})();
