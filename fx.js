/* TinVin camera filters: photos, stories and LIVE (v1).
   Face effects use Google MediaPipe Face Landmarker (Apache-2.0, see fx-license.txt). Its files
   (fx-vision.js, fx-wasm.js, fx-wasm.wasm, fx-face.task) download only when someone picks a face filter,
   and are kept on the phone after that. Colour filters need nothing extra. Nothing leaves the phone. */
(function () {
"use strict";
if (window.TVFX) return;
var VER = 1;
var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, "") : ""; })();
function T(s) { return window.I18N && I18N.t ? I18N.t(s) : s; }

// ---------------- the face mesh (468 points, triangles + texture places) ----------------
function u16(s) { var b = atob(s), a = new Uint16Array(b.length / 2); for (var i = 0; i < a.length; i++) a[i] = b.charCodeAt(2 * i) | (b.charCodeAt(2 * i + 1) << 8); return a; }
var TRI = u16("rQCbAIUA9gAhAAcAfgGOAWoBBwHSAfkANAGfAUQBTgBfAL8AZAGFAQgBfwAiAKIAcAEIAYUBiwCiACIACwEAAC4BJQBIAAAACwAuAQAACwAAAEgAXQHDAV4BeAB5AOcAxAFeAcMB6ADnAHkACwEuAQ0BJQAnAEgALwENAS4BSQBIACcAZQFXAV4BgAB5AHIAFQFeAVcBLwByAHkAXgHEAWUBeQCAAOgAxQFlAcQB6QDoAIAAKwFNASkBRQBDAGgATAEpAU0BZwBoAEMArwCYAIwBrwCrAJgAeQGMAZgAlACYAKsAfQGAAX4BmgCbAJ0AjgF+AYABrQCdAJsAGAFbAUoBMgBlAHYAXAFKAVsBdwB2AGUADQEvAQ4BJwAoAEkAMAEOAS8BSgBJACgACQBQAZcACQCXAGsAUQGXAFABbABrAJcAWAEWAWgBcwCDADAAFwFoARYBMQAwAIMABgGvAaIBIADCANMAqAGiAa8BzADTAMIAMAGYAQ4BSgAoALgAmQEOAZgBuQC4ACgAEAE2AZcBKgC3AFAAnwGXATYBvwBQALcAQgEOAZoBXAC6ACgAmQGaAQ4BuQAoALoAWwHBAVwBdgB3AOUAwgFcAcEB5gDlAHcAsgGwAa4B1gDSANQApgGuAbABygDUANIAOQE6ARIAUwASAFQAEQASADoBEQBUABIAMwF3ATIBTQBMAJIAIwEyAXcBPQCSAEwAAwGDAQQBHQAeAKAAhAEEAYMBoQCgAB4AHgGeAYABOACdAL4AjgGAAZ4BrQC+AJ0AogGoAZYBwgC2AMwATwGWAagBagDMALYAbwGgAWwBigCHAMAAsgFsAaAB1gDAAIcAhwGnAUcBpQBiAMsAZgFHAacBgQDLAGIAKgEtARwBRAA2AEcA+wAcAS0BFQBHADYABAATAQUABAAFAC0AGQEFABMBMwAtAAUA/gB1Af0AGAAXAJAAdgH9AHUBkQCQABcAQAFBATMBWgBNAFsAdwEzAUEBkgBbAE0AGAGpAZsBMgC7AM0AqwGbAakBzwDNALsApQE5AcgAyQDIAFMAEgDIADkBEgBTAMgATwFBAZYBagC2AFsAlQGWAUEBtQBbALYAlQFBAZQBtQC0AFsAQAGUAUEBWgBbALQAEQA6ARAAEQAQAFQAOwEQADoBVQBUABAAqQEKAaoBzQDOACQApwGqAQoBywAkAM4AcQGMAZABjACwAKsAeQGQAYwBlACrALAAhwENAUIBpQBcACcADgFCAQ0BKAAnAFwAoQHRAZ0BwQC9APUA0AGdAdEB9AD1AL0AAQECAYIBGwCfABwAgQGCAQIBngAcAJ8ABAGEAdMBHgD3AKEA0gHTAYQB9gChAPcA+ADIAaMBAwDEAOwAjwGjAcgBrgDsAMQATQEqAUwBaABnAEQAHAFMASoBNgBEAGcAHQEIAKEBNwDBAAgAqAChAQgAqAAIAMEAVAEFAVoBbwB1AB8AwAFaAQUB5AAfAHUAHQGhAbkBNwDdAMEAnQG5AaEBvQDBAN0ARwHMAUYBYgBhAPAASAFGAcwBYwDwAGEAFQFjAUkBLwBkAH4AcwFJAWMBjgB+AGQANQGIAbYBTwDaAKYAtwG2AYgB2wCmANoAfQF+AQABmgAaAJsAVQEAAX4BcACbABoAaAEXAaQBgwDGADEArQGkARcB0QAxAMYAbQFsAXsBiACWAIcAigF7AWwBqQCHAJYAYwEVAbUBfgDZAC8AVwG1ARUBcgAvANkAuwG8ARoB3wA0AOAAGwEaAbwBNQDgADQAGQETAWsBMwCGAC0AuAFrARMB3AAtAIYArwEGAYsB0wCqACAAcQGLAQYBjAAgAKoAUQErAVIBbABtAEUAKQFSASsBQwBFAG0ATwERAUEBagBbACsAdwFBAREBkgArAFsAXAHCAV0BdwB4AOYAwwFdAcIB5wDmAHgA0wFnAVYB9wBxAIIAvgFWAWcB4gCCAHEAGgEbAU4BNABpADUAJQFOARsBPwA1AGkA+gDKAc4BFADyAO4AzQHOAcoB8QDuAPIAFAFhASwBLgBGAHwAfwEsAWEBnAB8AEYARQEkAUQBYABfAD4ANAFEASQBTgA+AF8AGwEUASUBNQA/AC4ALAElARQBRgAuAD8AvwEIAVkB4wB0ACIAdAFZAQgBjwAiAHQAYAFZAVoBewB1AHQAVAFaAVkBbwB0AHUAAQATABIBAQAsABMAYgESARMAfQATACwA+AAZAcgBAwDsADMAawHIARkBhgAzAOwAqQGqAasBzQDPAM4AtAGrAaoB2ADOAM8AfAF9AfwAmQAWAJoAAAH8AH0BGgCaABYAhwGJAQ0BpQAnAKcACwENAYkBJQCnACcAxwCsAcgAxwDIANAApQHIAKwByQDQAMgASgFJAQoBZQAkAGQAcwEKAUkBjgBkACQApgGwAREBygArANQAHwERAbABOQDUACsAIgH6AEgBPABjABQAzgFIAfoA8gAUAGMAAgEeAYEBHACeADgAgAGBAR4BnQA4AJ4AVgG+AWEBcQB8AOIACQFhAb4BIwDiAHwAAQGCAQMBGwAdAJ8AgwEDAYIBoACfAB0ArgGmAa8B0gDTAMoAqAGvAaYBzADKANMAvQFWARQB4QAuAHEAYQEUAVYBfABxAC4AqAGmAU8BzABqAMoAEQFPAaYBKwDKAGoAMgEkATMBTABNAD4ARQEzASQBYAA+AE0AbgG/AWABiQB7AOMAWQFgAb8BdADjAHsALgEMAS8BSABJACYADwEvAQwBKQAmAEkAcwFmAQoBjgAkAIEApwEKAWYBywCBACQARwEmAcwBYgDwAEAAxwHMASYB6wBAAPAAJgFLARYBQAAwAGYAFwEWAUsBMQBmADAALwEPATABSQBKACkAEAEwAQ8BKgApAEoAqwG0AbIBzwDWANgAsAGyAbQB1ADYANYAMAEQAZgBSgC4ACoAlwGYARABtwAqALgAigGuAYsBqQCqANIArwGLAa4B0wDSAKoAiwFxAXoBqgCVAIwAkAF6AXEBsACMAJUAKAFOASsBQgBFAGkATQErAU4BaABpAEUAoQGoAF8BwQB6AKgABgBfAagABgCoAHoAGAGbAWABMgB7ALsAeAFgAZsBkwC7AHsAPwFAAUUBWQBgAFoAMwFFAUABTQBaAGAAHQEnAVABNwBrAEEAKAFQAScBQgBBAGsAlAFAAZMBtACzAFoAPwGTAUABWQBaALMASgFcAUkBZQBkAHcAXQFJAVwBeAB3AGQATgElAU0BaQBoAD8AKgFNASUBRAA/AGgAQwHGAW4BXQCJAOoAvwFuAcYB4wDqAIkAEAA7AQ8AEAAPAFUAPAEPADsBVgBVAA8ArQEXAWYB0QCBADEASwFmARcBZgAxAIEADwA8AQ4ADwAOAFYAPQEOADwBVwBWAA4ACAAdAQkACAAJADcAUAEJAB0BawA3AAkASQFdARUBZAAvAHgAXgEVAV0BeQB4AC8A/AD9AHwBFgCZABcAdgF8Af0AkQAXAJkAkgGTAT4BsgBYALMAPwE+AZMBWQCzAFgAXwEGAKMBegDEAAYAxQCjAQYAxQAGAMQARAE+AUUBXwBgAFgAPwFFAT4BWQBYAGAAjQFvAW0BrACIAIoAbAFtAW8BhwCKAIgAIAGzAY0BOgCsANcAbwGNAbMBigDXAKwAtgG3AVgB2gBzANsAFgFYAbcBMADbAHMADwE3ARABKQAqAFEANgEQATcBUABRACoABQAZAcMABQDDADMA+ADDABkBAwAzAMMAEQEfAXcBKwCSADkAIwF3AR8BPQA5AJIAjAGsAa8AqwCvANAAxwCvAKwBxwDQAK8ADAE4AQ8BJgApAFIANwEPATgBUQBSACkAvAG9ARsB4AA1AOEAFAEbAb0BLgDhADUA/gBTAXUBGACQAG4AhgF1AVMBowBuAJAAJwEaASgBQQBCADQATgEoARoBaQA0AEIAWgHAAVsBdQB2AOQAwQFbAcAB5QDkAHYAxgFkAb8B6gDjAH8ACAG/AWQBIgB/AOMAUAEoAVEBawBsAEIAKwFRASgBRQBCAGwAlwBRAQoAlwAKAGwAUgEKAFEBbQBsAAoAFgG3ASYBMABAANsAxwEmAbcB6wDbAEAAlwGfASQBtwA+AL8ANAEkAZ8BTgC/AD4AZgFzAa0BgQDRAI4AYwGtAXMBfgCOANEAWQF0AVQBdABvAI8ACQFUAXQBIwCPAG8AhAGGAdIBoQD2AKMA+QDSAYYBBwCjAPYAYAFaARgBewAyAHUAWwEYAVoBdgB1ADIAJwG6ARoBQQA0AN4AuwEaAboB3wDeADQAEwBeAGIBEwB9AF4AcgFiAV4AjQBeAH0AJwEdAboBQQDeADcAuQG6AR0B3QA3AN4AowHFAPgAxAADAMUAwwD4AMUAwwDFAAMAZwEHAf8AggAZACEA+QD/AAcBBwAhABkAEwESAbgBLQDcACwAyQG4ARIB7QAsANwALAF/AS0BRgBHAJwAcAEtAX8BiwCcAEcAoQFfAdEBwQD1AHoAnAHRAV8BvAB6APUA0gEHAdMB9gD3ACEAZwHTAQcBggAhAPcAhQH7AHABogCLABUALQFwAfsARwAVAIsAdgGCAXwBkQCZAJ8AgQF8AYIBngCfAJkAewGKAXoBlgCVAKkAiwF6AYoBqgCpAJUAXwGjAZwBegC8AMQAjwGcAaMBrgDEALwAqgFCAbQBzgDYAFwAmgG0AUIBugBcANgAgwF1AYQBoAChAJAAhgGEAXUBowCQAKEAiQFGAaQApwCkAGEAAgCkAEYBAgBhAKQAYgFyAc0BfQDxAI0AzgHNAXIB8gCNAPEAAAALAaQAAACkACUAiQGkAAsBpwAlAKQACwAMAC4BCwBIAAwADAEuAQwAJgAMAEgAggF2AYMBnwCgAJEAdQGDAXYBkACRAKAADAANAAwBDAAmAA0AOAEMAQ0AUgANACYAJQEsASoBPwBEAEYALQEqASwBRwBGAEQAVAEJAQUBbwAfACMAvgEFAQkB4gAjAB8AfAGBAX0BmQCaAJ4AgAF9AYEBnQCeAJoAGAFKAakBMgDNAGUACgGpAUoBJABlAM0ApwGHAaoBywDOAKUAQgGqAYcBXAClAM4ArQFjAaQB0QDGAH4AtQGkAWMB2QB+AMYAhwFHAYkBpQCnAGIARgGJAUcBYQBiAKcAyQG2AbgB7QDcANoAWAG4AbYBcwDaANwAfgFqAVUBmwBwAIUAzwFVAWoB8wCFAHAAyQHNAcsB7QDvAPEAygHLAc0B7gDxAO8AsgGuAWwB1gCHANIAigFsAa4BqQDSAIcAngHPAY4BvgCtAPMAagGOAc8BhQDzAK0ABgGsAXEBIACMANAAjAFxAawBqwDQAIwAyQESAc0B7QDxACwAYgHNARIBfQAsAPEAPAGTAT0BVgBXALMAkgE9AZMBsgCzAFcAOwGUATwBVQBWALQAkwE8AZQBswC0AFYAOgGVATsBVABVALUAlAE7AZUBtAC1AFUAOQGWAToBUwBUALYAlQE6AZYBtQC2AFQAogGWAaUBwgDJALYAOQGlAZYBUwC2AMkAbgGRAUMBiQBdALEAaQFDAZEBhACxAF0AmAGXATIBuABMALcAJAEyAZcBPgC3AEwAmAEyAZkBuAC5AEwAIwGZATIBPQBMALkAmgGZAR8BugA5ALkAIwEfAZkBPQC5ADkAtAGaAbAB2ADUALoAHwGwAZoBOQC6ANQAsgGgAasB1gDPAMAAmwGrAaABuwDAAM8ACAFwAXQBIgCPAIsAfwF0AXABnACLAI8AyQHLAbYB7QDaAO8ANQG2AcsBTwDvANoAYAF4AW4BewCJAJMAkQFuAXgBsQCTAIkABAABABMBBAAtAAEAEgETAQEALAABAC0ArAEGAaUB0ADJACAAogGlAQYBwgAgAMkARwFmASYBYgBAAIEASwEmAWYBZgCBAEAAbwGzAaABigDAANcAsQGgAbMB1QDXAMAAxwG3ASEB6wA7ANsAiAEhAbcBpgDbADsASAHOAUYBYwBhAPIAcgFGAc4BjQDyAGEARgFyAQIAYQACAI0AXgACAHIBXgCNAAIAzAHHATEB8ABLAOsAIQExAccBOwDrAEsAwAFTAcEB5ADlAG4A/gDBAVMBGABuAOUABQG+Af8AHwAZAOIAZwH/AL4BggDiABkAwQH+AMIB5QDmABgA/QDCAf4AFwAYAOYAwgH9AMMB5gDnABcA/ADDAf0AFgAXAOcAwwH8AMQB5wDoABYAAAHEAfwAGgAWAOgAAAFVAcQBGgDoAHAAxQHEAVUB6QBwAOgAnQHQAZ4BvQC+APQAzwGeAdAB8wD0AL4AuQGdAR4B3QA4AL0AngEeAZ0BvgC9ADgAuQEeAboB3QDeADgAAgG6AR4BHAA4AN4AugECAbsB3gDfABwAAQG7AQIBGwAcAN8AvAG7AQMB4AAdAN8AAQEDAbsBGwDfAB0AAwEEAbwBHQDgAB4AvQG8AQQB4QAeAOAABAHTAb0BHgDhAPcAVgG9AdMBcQD3AOEA+gA1AcoBFADuAE8AywHKATUB7wBPAO4AIgExAYgBPACmAEsAIQGIATEBOwBLAKYAzAExAUgB8ABjAEsAIgFIATEBPABLAGMAeAGxAZEBkwCxANUAswGRAbEB1wDVALEA+gAiATUBFABPADwAiAE1ASIBpgA8AE8AmwGgAXgBuwCTAMAAsQF4AaAB1QDAAJMAVQHPAcUBcADpAPMA0AHFAc8B9ADzAOkAxQHQAWUB6QCAAPQA0QFlAdAB9QD0AIAAnAFXAdEBvAD1AHIAZQHRAVcBgAByAPUAtQFXAY8B2QCuAHIAnAGPAVcBvAByAK4AawG4AWgBhgCDANwAWAFoAbgBcwDcAIMAyAGkAY8B7ACuAMYAtQGPAaQB2QDGAK4AyAFrAaQB7ADGAIYAaAGkAWsBgwCGAMYAaQGRASABhAA6ALEAswEgAZEB1wCxADoAYQEJAX8BfACcACMAdAF/AQkBjwAjAJwA/wD5AFMBGQBuAAcAhgFTAfkAowAHAG4ABQH/AMABHwDkABkAUwHAAf8AbgAZAOQADgA9AQ0ADgANAFcAOAENAD0BUgBXAA0APQGSATgBVwBSALIANwE4AZIBUQCyAFIAkgE+ATcBsgBRAFgANgE3AT4BUABYAFEAPgFEATYBWABQAF8AnwE2AUQBvwBfAFAA");
var UV = (function () { var q = u16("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"), a = new Float32Array(q.length); for (var i = 0; i < q.length; i++) a[i] = q[i] / 65535; return a; })();
var OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
var JAW = [234, 93, 132, 58, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288, 361, 323, 454];
var EYE_L = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
var EYE_R = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
var BROW_L = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46], BROW_R = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
var LIP_O = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
var LIP_I = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
var LOWLIP = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291], UPLIP = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291];
var UPLIP_IN = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308];
var UNDERNOSE = [57, 186, 92, 165, 167, 164, 393, 391, 322, 410, 287];
// texture space for face pictures: x = (u + 0.1) / 1.2, y = (1.05 - v) / 1.2 (a little room around the face, for beards)
var U0 = -0.1, V1 = 1.05, UR = 1.2;

// ---------------- the 20 filters ----------------
var HAIR = [["#1d1612", [0.12, 0.09, 0.07]], ["#3b2618", [0.23, 0.15, 0.09]], ["#6b4426", [0.42, 0.27, 0.15]], ["#a27b4a", [0.64, 0.48, 0.28]], ["#8f8b86", [0.56, 0.55, 0.53]]];
var LIST = [
  { id: "none", n: "Normal" },
  { id: "beard", n: "Beard & mustache", face: 1, hair: "full" },
  { id: "stache", n: "Mustache", face: 1, hair: "stache" },
  { id: "beardonly", n: "Beard", face: 1, hair: "beard" },
  { id: "goatee", n: "Goatee", face: 1, hair: "goatee" },
  { id: "slim", n: "Slim face", face: 1, warp: { slim: 0.12 } },
  { id: "chubby", n: "Full face", face: 1, warp: { slim: -0.11 } },
  { id: "eyes", n: "Big eyes", face: 1, warp: { eyes: 0.32 } },
  { id: "nose", n: "Small nose", face: 1, warp: { nose: 0.4 } },
  { id: "smooth", n: "Smooth skin", face: 1, skin: 0.9, look: { br: 0.03, sat: 1.04 } },
  { id: "lips", n: "Lipstick", face: 1, lips: 1 },
  { id: "glam", n: "Glam", face: 1, skin: 0.75, lips: 1, blush: 1, warp: { eyes: 0.1, slim: 0.05 }, look: { br: 0.03, sat: 1.06, warm: 0.02 } },
  { id: "bright", n: "Bright", look: { br: 0.09, ct: 1.03, sat: 1.06, sm: 0.25 }, sw: "radial-gradient(circle at 35% 30%,#fff,#fff4cc 40%,#ffcf5a)" },
  { id: "warm", n: "Warm", look: { br: 0.02, sat: 1.1, warm: 0.07 }, sw: "linear-gradient(140deg,#ffd29a,#f08a4b 55%,#c4472d)" },
  { id: "cool", n: "Cool", look: { br: 0.02, sat: 1.02, warm: -0.07 }, sw: "linear-gradient(140deg,#d6efff,#7db7f0 55%,#2f63c4)" },
  { id: "gold", n: "Gold", look: { ct: 1.06, sat: 1.12, warm: 0.06, tint: [1.05, 1, 0.84] }, sw: "linear-gradient(140deg,#fff1b8,#e2bd57 50%,#9a6d10)" },
  { id: "rose", n: "Rose", look: { br: 0.04, sat: 1.05, tint: [1.07, 0.95, 1], sm: 0.35 }, sw: "linear-gradient(140deg,#ffe3ea,#f2a0b6 55%,#c95b7c)" },
  { id: "vivid", n: "Vivid", look: { ct: 1.1, sat: 1.4 }, sw: "conic-gradient(from 30deg,#ff4d6d,#ffd23f,#3ddc97,#3fa7ff,#b65cff,#ff4d6d)" },
  { id: "film", n: "Film", look: { ct: 0.92, sat: 0.82, warm: 0.04, fade: 0.1, vig: 0.35, grain: 0.05 }, sw: "linear-gradient(140deg,#efe0c4,#b59d7c 55%,#6f5d48)" },
  { id: "bw", n: "B&W", look: { ct: 1.12, sat: 0, vig: 0.25 }, sw: "linear-gradient(140deg,#fafafa,#9a9a9a 50%,#262626)" },
  { id: "cinema", n: "Cinema", look: { ct: 1.08, sat: 1.05, to: 0.6, vig: 0.4 }, sw: "linear-gradient(140deg,#16525a,#3f8a8c 45%,#f0a05a)" }
];
var BY = {}; LIST.forEach(function (f) { BY[f.id] = f; });
function lookOf(f) { return typeof f.look === "object" ? f.look : {}; }

// ---------------- icons (drawn lines, not emoji) ----------------
var S0 = '<svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
var FACE = '<path d="M24 6c-8.5 0-13.5 6.5-13.5 15 0 10 6 21 13.5 21s13.5-11 13.5-21C37.5 12.5 32.5 6 24 6z" opacity=".55"/>';
var IC = {
  none: S0 + '<circle cx="24" cy="24" r="14"/><path d="M14 34L34 14"/></svg>',
  beard: S0 + FACE + '<path d="M11.5 25c1 9 6 16.5 12.5 16.5S35.5 34 36.5 25c-2 3-4.5 4.5-7 4.5-1.6-1.6-3.4-2.3-5.5-2.3s-3.9.7-5.5 2.3c-2.5 0-5-1.5-7-4.5z" fill="currentColor" stroke="none"/><path d="M17.5 27.5c2.2-2.6 4.4-3.6 6.5-1.8 2.1-1.8 4.3-.8 6.5 1.8" stroke-width="2.6"/></svg>',
  stache: S0 + '<path d="M5 25c3.5 5 9.5 5.5 14 1.5 2-1.8 3.4-3.2 5-3.2s3 1.4 5 3.2c4.5 4 10.5 3.5 14-1.5-.5 6-6.5 10.5-13 8-2.6-1-4.4-2.4-6-3.8-1.6 1.4-3.4 2.8-6 3.8-6.5 2.5-12.5-2-13-8z" fill="currentColor" stroke="none"/></svg>',
  beardonly: S0 + FACE + '<path d="M11.5 25c1 9 6 16.5 12.5 16.5S35.5 34 36.5 25c-1.8 3.5-4 5.5-6.5 6.5-1.6-1.2-3.6-1.8-6-1.8s-4.4.6-6 1.8c-2.5-1-4.7-3-6.5-6.5z" fill="currentColor" stroke="none"/></svg>',
  goatee: S0 + FACE + '<path d="M17 27c2.4-2.4 4.6-3.2 7-1.4 2.4-1.8 4.6-1 7 1.4" stroke-width="2.6"/><path d="M18.5 31.5c1 5 3 8.5 5.5 8.5s4.5-3.5 5.5-8.5c-1.8 1-3.6 1.5-5.5 1.5s-3.7-.5-5.5-1.5z" fill="currentColor" stroke="none"/></svg>',
  slim: S0 + '<path d="M24 7c-6.5 0-10 6-10 13.5 0 9 4.5 19.5 10 19.5s10-10.5 10-19.5C34 13 30.5 7 24 7z"/><path d="M4 28h6m-2.5-3L10 28l-2.5 3M44 28h-6m2.5-3L38 28l2.5 3"/></svg>',
  chubby: S0 + '<path d="M24 8c-9.5 0-14 6-14 13.5 0 10 6.5 18.5 14 18.5s14-8.5 14-18.5C38 14 33.5 8 24 8z"/><path d="M8 29H2.5m3-3l-3 3 3 3M40 29h5.5m-3-3l3 3-3 3"/></svg>',
  eyes: S0 + '<path d="M4 24s7.5-11 20-11 20 11 20 11-7.5 11-20 11S4 24 4 24z"/><circle cx="24" cy="24" r="7.5" fill="currentColor" stroke="none"/><circle cx="26.5" cy="21.5" r="2" fill="#111" stroke="none"/></svg>',
  nose: S0 + '<path d="M24 8v17c-3.5 1-6.5 3.2-6.5 6.2 0 2.2 2 3.6 4.3 3.6h4.4c2.3 0 4.3-1.4 4.3-3.6 0-3-3-5.2-6.5-6.2"/><path d="M8 31h5m-2-2.5l2 2.5-2 2.5M40 31h-5m2-2.5L35 31l2 2.5"/></svg>',
  smooth: S0 + '<path d="M22 7l2.6 8.8L33 18.5l-8.4 2.7L22 30l-2.6-8.8-8.4-2.7 8.4-2.7z" fill="currentColor" stroke="none"/><path d="M35 27l1.5 4.5L41 33l-4.5 1.5L35 39l-1.5-4.5L29 33l4.5-1.5z" fill="currentColor" stroke="none"/><path d="M12 33l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" stroke="none"/></svg>',
  lips: S0 + '<path d="M5 24c4-6 9-9 13-7 2.2 1 4.2 1 6 0s3.8-1 6 0c4-2 9 1 13 7-4.5 7-11.5 11-19 11S9.5 31 5 24z" fill="currentColor" stroke="none"/><path d="M5.5 24.2c6 1.5 12.5 2.2 18.5 2.2s12.5-.7 18.5-2.2" stroke="#111" stroke-width="1.6"/></svg>',
  glam: S0 + '<path d="M5 27s7-9 19-9 19 9 19 9-7 9-19 9S5 27 5 27z"/><circle cx="24" cy="27" r="5.5" fill="currentColor" stroke="none"/><path d="M10 20l-2.5-4M17 16.5l-1.2-4.5M24 15.5V11M31 16.5l1.2-4.5M38 20l2.5-4"/></svg>'
};
function iconOf(f) { return IC[f.id] || ""; }

// ---------------- CSS for the filter row and the camera screen ----------------
var CSS = [
  ".tvfx-strip{display:flex;gap:12px;overflow-x:auto;padding:4px 4px 8px;-webkit-overflow-scrolling:touch;scrollbar-width:none}",
  ".tvfx-strip::-webkit-scrollbar{display:none}",
  ".tvfx-b{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:6px;width:64px;background:none;border:0;padding:0;color:rgba(255,255,255,.85);font:700 11px/1.15 system-ui,-apple-system,sans-serif;text-align:center;cursor:pointer}",
  ".tvfx-i{position:relative;width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#e8c36a;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.14),rgba(255,255,255,.04) 60%),#15120c;border:2px solid rgba(232,195,106,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}",
  ".tvfx-i.sw{border-color:rgba(255,255,255,.35)}",
  ".tvfx-i.sw:after{content:'';position:absolute;inset:0;border-radius:50%;background:linear-gradient(160deg,rgba(255,255,255,.35),rgba(255,255,255,0) 45%)}",
  ".tvfx-b.on{color:#ffe39a}",
  ".tvfx-b.on .tvfx-i{border-color:#e8c36a;box-shadow:0 0 0 3px rgba(232,195,106,.25),0 0 18px rgba(232,195,106,.55)}",
  ".tvfx-b .tvfx-r{position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(#e8c36a calc(var(--p,0)*1%),rgba(255,255,255,.12) 0);-webkit-mask:radial-gradient(circle,transparent 30px,#000 31px);mask:radial-gradient(circle,transparent 30px,#000 31px);display:none}",
  ".tvfx-b.ld .tvfx-r{display:block}",
  ".tvfx-n{display:block;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".tvfx-sep{flex:0 0 1px;align-self:stretch;margin:6px 2px 22px;background:rgba(232,195,106,.3)}",
  ".tvfx-hc{display:flex;gap:12px;justify-content:center;padding:2px 0 10px}",
  ".tvfx-hc.hide{display:none}",
  ".tvfx-c{width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,.5);padding:0;cursor:pointer}",
  ".tvfx-c.on{border-color:#e8c36a;box-shadow:0 0 0 3px rgba(232,195,106,.35)}",
  ".tvfx-cam{position:fixed;inset:0;z-index:2147483000;background:#000;color:#fff;display:flex;flex-direction:column;font-family:system-ui,-apple-system,sans-serif;-webkit-user-select:none;user-select:none}",
  ".tvfx-view{position:absolute;inset:0;overflow:hidden;background:#000}",
  ".tvfx-view canvas{width:100%;height:100%;object-fit:cover;display:block}",
  ".tvfx-view.fit canvas{object-fit:contain}",
  ".tvfx-top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 0}",
  ".tvfx-rb{width:44px;height:44px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}",
  ".tvfx-rb.hide{visibility:hidden}",
  ".tvfx-msg{position:relative;z-index:2;align-self:center;margin-top:14px;padding:8px 14px;border-radius:99px;background:rgba(0,0,0,.6);border:1px solid rgba(232,195,106,.45);font-size:13px;font-weight:700;color:#ffe39a}",
  ".tvfx-msg.hide{display:none}",
  ".tvfx-bot{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:12px 8px calc(env(safe-area-inset-bottom,0px) + 14px);background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.72) 30%)}",
  ".tvfx-ctl{display:flex;align-items:center;justify-content:space-around;padding-top:8px}",
  ".tvfx-ctl.hide,.tvfx-done.hide{display:none}",
  ".tvfx-shut{width:76px;height:76px;border-radius:50%;border:4px solid #e8c36a;background:radial-gradient(circle,#fff 0 60%,rgba(255,255,255,.2) 61%);box-shadow:0 0 22px rgba(232,195,106,.5);cursor:pointer}",
  ".tvfx-shut:active{transform:scale(.94)}",
  ".tvfx-done{display:flex;gap:12px;padding:10px 6px 0}",
  ".tvfx-done button{flex:1;height:50px;border-radius:16px;font-weight:800;font-size:15px;cursor:pointer}",
  ".tvfx-re{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25)}",
  ".tvfx-use{border:0;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f)}"
].join("\n");
function css() { if (document.getElementById("tvfx-css")) return; var s = document.createElement("style"); s.id = "tvfx-css"; s.textContent = CSS; document.head.appendChild(s); }

// filter row: Normal, the 11 face filters | the 9 colour filters
function stripHTML(cur) {
  css();
  var h = '<div class="tvfx-strip" translate="yes">';
  LIST.forEach(function (f, i) {
    if (f.id === "bright") h += '<span class="tvfx-sep"></span>';
    h += '<button type="button" class="tvfx-b' + (f.id === cur ? " on" : "") + '" data-fx="' + f.id + '"><span class="tvfx-i' + (f.sw ? " sw" : "") + '"' + (f.sw ? ' style="background:' + f.sw + '"' : "") + '>' + (f.sw ? "" : iconOf(f)) + '<span class="tvfx-r"></span></span><span class="tvfx-n">' + f.n + '</span></button>';
  });
  return h + "</div>";
}
function colorsHTML(cur, show) {
  css();
  return '<div class="tvfx-hc' + (show ? "" : " hide") + '">' + HAIR.map(function (c, i) { return '<button type="button" class="tvfx-c' + (i === cur ? " on" : "") + '" data-hc="' + i + '" style="background:' + c[0] + '" aria-label="' + c[0] + '"></button>'; }).join("") + "</div>";
}
function setLoading(root, id, p) {
  if (!root) return;
  root.querySelectorAll(".tvfx-b").forEach(function (b) {
    var on = b.dataset.fx === id && p != null && p < 100;
    b.classList.toggle("ld", on);
    if (on) b.style.setProperty("--p", Math.round(p));
  });
}

// ---------------- loading the face model (once; kept in the phone's cache) ----------------
var LM = null, LMP = null, LMmode = "VIDEO";
function bytes(url, onp, w0, w1) {
  function net() {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      var len = +r.headers.get("content-length") || 0;
      if (!r.body || !r.body.getReader || !len) return r.arrayBuffer();
      var rd = r.body.getReader(), got = 0, parts = [];
      return (function pump() {
        return rd.read().then(function (x) {
          if (x.done) { var out = new Uint8Array(got), o = 0; parts.forEach(function (p) { out.set(p, o); o += p.length; }); return out.buffer; }
          parts.push(x.value); got += x.value.length; if (onp) onp(w0 + (w1 - w0) * Math.min(1, got / len));
          return pump();
        });
      })();
    });
  }
  if (!window.caches) return net();
  return caches.open("tv-fx-" + VER).then(function (c) {
    return c.match(url).then(function (hit) {
      if (hit) return hit.arrayBuffer().then(function (b) { if (onp) onp(w1); return b; });
      return net().then(function (b) { c.put(url, new Response(b.slice(0))).catch(function () {}); return b; });
    });
  }).catch(function () { return net(); });
}
// face filters need WebAssembly SIMD (iPhone: iOS 16.4 or newer)
function faceOk() {
  try { return typeof WebAssembly === "object" && WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; }
}
function loadFace(onp) {
  if (LM) { if (onp) onp(100); return Promise.resolve(LM); }
  if (LMP) return LMP;
  if (!faceOk()) { var er = new Error("unsupported"); er.unsupported = true; return Promise.reject(er); }
  var q = "?v=" + VER, pa = 0, pb = 0, last = 0;
  var tell = function () { var p = Math.floor(pa * 0.78 + pb * 0.18); if (p > last) { last = p; if (onp) onp(p); } };
  LMP = Promise.all([
    import(BASE + "fx-vision.js" + q),
    bytes(BASE + "fx-wasm.wasm" + q, function (p) { pa = p; tell(); }, 0, 100),
    bytes(BASE + "fx-face.task" + q, function (p) { pb = p; tell(); }, 0, 100)
  ]).then(function (r) {
    var FL = r[0].FaceLandmarker;
    var wasmUrl = URL.createObjectURL(new Blob([r[1]], { type: "application/wasm" }));
    var fs = { wasmLoaderPath: BASE + "fx-wasm.js" + q, wasmBinaryPath: wasmUrl };
    var opt = function (d) { return { baseOptions: { modelAssetBuffer: new Uint8Array(r[2]), delegate: d }, runningMode: "VIDEO", numFaces: 1, minFaceDetectionConfidence: 0.5, minFacePresenceConfidence: 0.5, minTrackingConfidence: 0.5 }; };
    var cpuOnly = /HeadlessChrome/.test(navigator.userAgent) || window.TVFX_CPU;
    return (cpuOnly ? Promise.reject(0) : FL.createFromOptions(fs, opt("GPU"))).catch(function () { return FL.createFromOptions(fs, opt("CPU")); });
  }).then(function (lm) { LM = lm; LMmode = "VIDEO"; LMP = null; if (onp) onp(100); return lm; })
    .catch(function (e) { LMP = null; throw e; });
  return LMP;
}
function release() { if (LM) { try { LM.close(); } catch (e) {} } LM = null; LMP = null; }
function setMode(m) { if (!LM || LMmode === m) return Promise.resolve(); LMmode = m; return LM.setOptions({ runningMode: m }); }

// ---------------- face textures (drawn once, in the face's own map) ----------------
function P(i) { return [UV[2 * i], UV[2 * i + 1]]; }
function pts(ids, dv) { return ids.map(function (i) { return [UV[2 * i], UV[2 * i + 1] + (dv || 0)]; }); }
function mir(a) { return a.map(function (p) { return [1 - p[0], p[1]]; }).reverse(); }
function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
function toC(p, S) { return [(p[0] - U0) / UR * S, (V1 - p[1]) / UR * S]; }
function fillPoly(ctx, a, S) { ctx.beginPath(); a.forEach(function (p, k) { var c = toC(p, S); if (k) ctx.lineTo(c[0], c[1]); else ctx.moveTo(c[0], c[1]); }); ctx.closePath(); ctx.fill(); }
var CHEEK_L = [[-0.06, 0.56], [0.0, 0.52], [0.06, 0.47], [0.14, 0.425], [0.22, 0.39], [0.29, 0.36], [0.335, 0.335]];
var BELOW = [[1.09, 0.52], [1.09, 0.3], [0.97, 0.04], [0.78, -0.1], [0.5, -0.16], [0.22, -0.1], [0.03, 0.04], [-0.09, 0.3], [-0.09, 0.52]];
function shapes(style) {
  var low = pts(LOWLIP, -0.008), up = pts(UPLIP, 0.004);
  // the mustache hangs a little over the upper lip and reaches up to just under the nose
  var over = UPLIP.map(function (i, k) { return lerp(P(i), P(UPLIP_IN[k]), k === 0 || k === 10 ? 0 : 0.35); });
  var nose = UNDERNOSE.map(function (i, k) { return lerp(P(i), up[Math.min(up.length - 1, k)], 0.08); });
  var stache = [[0.34, 0.278]].concat(over, [[0.66, 0.278]], nose.slice().reverse());
  var beard = CHEEK_L.concat([[0.343, 0.31]], low, [[0.657, 0.31]], mir(CHEEK_L), BELOW);
  var chin = [[0.35, 0.312], [0.343, 0.24], [0.365, 0.15], [0.415, 0.072], [0.5, 0.04], [0.585, 0.072], [0.635, 0.15], [0.657, 0.24], [0.65, 0.312]].concat(low.slice().reverse());
  if (style === "stache") return [stache];
  if (style === "beard") return [beard];
  if (style === "goatee") return [chin, stache];
  return [beard, stache];
}
function blurA(a, S, r, n) {
  var b = new Float32Array(a.length), x, y, i, s, w = 2 * r + 1;
  for (var it = 0; it < n; it++) {
    for (y = 0; y < S; y++) { var row = y * S; s = 0; for (x = -r; x <= r; x++) s += a[row + Math.min(S - 1, Math.max(0, x))]; for (x = 0; x < S; x++) { b[row + x] = s / w; s += a[row + Math.min(S - 1, x + r + 1)] - a[row + Math.max(0, x - r)]; } }
    for (x = 0; x < S; x++) { s = 0; for (y = -r; y <= r; y++) s += b[Math.min(S - 1, Math.max(0, y)) * S + x]; for (y = 0; y < S; y++) { a[y * S + x] = s / w; s += b[Math.min(S - 1, y + r + 1) * S + x] - b[Math.max(0, y - r) * S + x]; } }
  }
  return a;
}
function maskOf(draw, S, r, n) {
  var cv = document.createElement("canvas"); cv.width = cv.height = S;
  var c = cv.getContext("2d"); c.fillStyle = "#fff"; c.strokeStyle = "#fff"; draw(c, S);
  var d = c.getImageData(0, 0, S, S).data, a = new Float32Array(S * S);
  for (var i = 0; i < a.length; i++) a[i] = d[4 * i + 3] / 255;
  return r ? blurA(a, S, r, n || 2) : a;
}
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var TEX = {};
function smooth01(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
// Beard picture (1024x1024, as raw pixels so nothing is lost): R = hair shade, G = hair strands, A = where the beard is
function hairData(style) {
  if (TEX["h" + style]) return TEX["h" + style];
  var S = 1024, sh = shapes(style), st = style !== "beard";
  var hasB = style === "full" || style === "beard" || style === "goatee";
  var CB = hasB ? maskOf(function (c) { fillPoly(c, sh[0], S); }, S, 20, 2) : null;
  var CM = st ? maskOf(function (c) { fillPoly(c, sh[sh.length - 1], S); }, S, 3, 2) : null;
  var N = S * S, C = new Float32Array(N), M = new Float32Array(N), i, x, y;
  for (y = 0; y < S; y++) {
    var v = V1 - y / S * UR, dens = style === "goatee" ? 1 : 0.5 + 0.5 * smooth01(0.4, 0.2, v);
    for (x = 0; x < S; x++) {
      i = y * S + x;
      var b = CB ? CB[i] * dens : 0, m = CM ? Math.min(1, CM[i] * 1.3) : 0;
      C[i] = Math.max(b, m); M[i] = m;
    }
  }
  // strands, drawn on a canvas (8 shades, so it is fast)
  var cv = document.createElement("canvas"); cv.width = cv.height = S;
  var ctx = cv.getContext("2d"), R = rng(7), k;
  var groups = []; for (k = 0; k < 8; k++) groups.push([]);
  var area = 0; for (i = 0; i < N; i += 9) area += C[i]; area *= 9;
  var n = Math.round(area * 0.05);
  for (var j = 0, tries = 0; j < n && tries < n * 8; tries++) {
    x = R() * S; y = R() * S; i = (y | 0) * S + (x | 0);
    var cov = C[i]; if (R() > cov) continue;
    j++;
    var u = x / S * UR + U0, inSt = M[i] > 0.45, ang, len;
    if (inSt) { var sd = u < 0.5 ? 1 : -1, off = Math.min(1, Math.abs(u - 0.5) / 0.14); ang = Math.PI / 2 + sd * (0.2 + 0.7 * off) + (R() - 0.5) * 0.35; len = 9 + R() * 12; }
    else { ang = Math.PI / 2 + (0.5 - u) * 1.2 + (R() - 0.5) * 0.5; len = 10 + R() * 16; }
    len *= 0.55 + 0.45 * cov;
    var dx = Math.cos(ang) * len, dy = Math.sin(ang) * len, cu = (R() - 0.5) * 0.6;
    groups[(R() * 8) | 0].push([x, y, x + dx * 0.5 - dy * cu * 0.5, y + dy * 0.5 + dx * cu * 0.5, x + dx, y + dy]);
  }
  ctx.lineCap = "round";
  groups.forEach(function (gr, k) {
    var g = Math.round(38 + k * 22);
    ctx.strokeStyle = "rgba(" + g + "," + g + "," + g + ",0.8)";
    ctx.lineWidth = 0.9 + (k % 3) * 0.35;
    ctx.beginPath();
    gr.forEach(function (q) { ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2], q[3], q[4], q[5]); });
    ctx.stroke();
  });
  var sd2 = ctx.getImageData(0, 0, S, S).data, out = new ImageData(S, S), d = out.data;
  for (i = 0; i < N; i++) {
    var a = C[i]; if (a < 0.01) continue;
    var sa = sd2[4 * i + 3] / 255;
    d[4 * i] = sa > 0.02 ? sd2[4 * i] : 70;             // shade
    d[4 * i + 1] = Math.round(255 * Math.min(1, sa * (0.3 + 0.75 * a)));   // strands (fewer at the soft edges)
    d[4 * i + 3] = Math.round(255 * smooth01(0.02, 0.9, a));
  }
  return (TEX["h" + style] = out);
}
// lipstick + blush picture: colour in RGB, strength in A
function makeupData(lips, blush) {
  var key = "m" + lips + blush; if (TEX[key]) return TEX[key];
  var S = 1024, out = new ImageData(S, S), d = out.data, i;
  var A = lips ? maskOf(function (c) { fillPoly(c, pts(LIP_O), S); c.globalCompositeOperation = "destination-out"; fillPoly(c, pts(LIP_I), S); }, S, 3, 2) : null;
  var cs = [toC([0.255, 0.425], S), toC([0.745, 0.425], S)], rr = 0.13 / UR * S;
  for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
    i = y * S + x;
    var la = A ? Math.min(1, A[i] * 1.3) : 0, ba = 0;
    if (blush) cs.forEach(function (c) { var q = Math.hypot(x - c[0], y - c[1]) / rr; if (q < 1) ba = Math.max(ba, (1 - q * q) * (1 - q * q) * 0.32); });
    if (la > 0.01) { d[4 * i] = 178; d[4 * i + 1] = 28; d[4 * i + 2] = 52; d[4 * i + 3] = Math.round(la * 230); }
    else if (ba > 0.01) { d[4 * i] = 232; d[4 * i + 1] = 118; d[4 * i + 2] = 124; d[4 * i + 3] = Math.round(ba * 255); }
  }
  return (TEX[key] = out);
}
function skinData() {
  if (TEX.skin) return TEX.skin;
  var S = 512;
  var A = maskOf(function (c) {
    fillPoly(c, pts(OVAL), S);
    c.globalCompositeOperation = "destination-out"; c.lineJoin = "round";
    [EYE_L, EYE_R, BROW_L, BROW_R, LIP_O].forEach(function (g, k) { c.lineWidth = k < 2 ? 14 : 10; fillPoly(c, pts(g), S); c.beginPath(); pts(g).forEach(function (p, j) { var q = toC(p, S); if (j) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.stroke(); });
    var nl = toC(P(98), S), nr = toC(P(327), S); c.beginPath(); c.ellipse((nl[0] + nr[0]) / 2, (nl[1] + nr[1]) / 2, Math.abs(nr[0] - nl[0]) * 0.6, 7, 0, 0, 7); c.fill();
  }, S, 6, 2);
  var out = new ImageData(S, S), d = out.data;
  for (var i = 0; i < A.length; i++) { d[4 * i] = d[4 * i + 1] = d[4 * i + 2] = 255; d[4 * i + 3] = Math.min(255, A[i] * 300); }
  return (TEX.skin = out);
}

// ---------------- the drawing engine (WebGL) ----------------
var VS = "attribute vec2 a_p;attribute vec2 a_t;attribute vec2 a_u;attribute float a_i;varying vec2 v_t;varying vec2 v_u;varying float v_i;void main(){v_t=a_t;v_u=a_u;v_i=a_i;gl_Position=vec4(a_p,0.0,1.0);}";
var HEAD = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v_t;varying vec2 v_u;varying float v_i;vec2 uvt(vec2 u){return vec2((u.x+0.1)/1.2,(1.05-u.y)/1.2);}\n";
var FS_MAIN = HEAD + [
  "uniform sampler2D s_src;uniform sampler2D s_mask;uniform vec2 u_px;uniform vec2 u_res;uniform float u_rad;",
  "uniform float u_br;uniform float u_ct;uniform float u_sat;uniform float u_warm;uniform float u_fade;uniform float u_sm;uniform float u_skin;uniform float u_vig;uniform float u_grain;uniform float u_to;uniform float u_seed;uniform vec3 u_tint;",
  "float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+u_seed)*43758.5453);}",
  "void main(){vec3 c=texture2D(s_src,v_t).rgb;float s=u_sm;",
  "if(u_skin>0.0){float m=texture2D(s_mask,uvt(v_u)).a*v_i;s=max(s,u_skin*m);}",
  "if(s>0.001){vec3 acc=c;float ws=1.0;for(int i=0;i<8;i++){float a=float(i)*0.785398+0.39;vec2 o=vec2(cos(a),sin(a))*u_px*u_rad;",
  " vec3 n=texture2D(s_src,v_t+o).rgb;vec3 d=n-c;float w=exp(-dot(d,d)*45.0);acc+=n*w;ws+=w;",
  " n=texture2D(s_src,v_t+o*2.2).rgb;d=n-c;w=exp(-dot(d,d)*45.0)*0.8;acc+=n*w;ws+=w;}c=mix(c,acc/ws,s);}",
  "c+=u_br;c=(c-0.5)*u_ct+0.5;float l=dot(c,vec3(0.299,0.587,0.114));c=mix(vec3(l),c,u_sat);c.r+=u_warm;c.b-=u_warm;c*=u_tint;",
  "if(u_to>0.0){c+=mix(vec3(-0.02,0.03,0.06),vec3(0.07,0.02,-0.06),smoothstep(0.15,0.85,l))*u_to;}",
  "c=c*(1.0-u_fade)+u_fade*0.6;",
  "if(u_vig>0.0){vec2 q=gl_FragCoord.xy/u_res-0.5;c*=1.0-u_vig*dot(q,q)*1.8;}",
  "if(u_grain>0.0){c+=(hash(gl_FragCoord.xy)-0.5)*u_grain;}",
  "gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}"
].join("\n");
var FS_OV = HEAD + [
  "uniform sampler2D s_ov;uniform sampler2D s_src;uniform vec3 u_col;uniform float u_mode;uniform float u_op;",
  "void main(){vec4 o=texture2D(s_ov,uvt(v_u));vec3 s=texture2D(s_src,v_t).rgb;float l=dot(s,vec3(0.299,0.587,0.114));vec3 c;",
  "float a=o.a;",
  "if(u_mode<0.5){vec3 hair=u_col*(0.45+1.25*o.r)*(0.45+1.1*l);vec3 base=mix(s,s*u_col*1.6+u_col*0.25,0.55);c=mix(base,hair,clamp(o.g*1.1,0.0,1.0));}",
  "else{float lo=max(dot(o.rgb,vec3(0.299,0.587,0.114)),0.05);vec3 t=clamp(s*o.rgb/lo*0.8,0.0,1.0);c=mix(s,t,0.72);}",
  "gl_FragColor=vec4(clamp(c,0.0,1.0),a*u_op*v_i);}"
].join("\n");

function Engine(opts) {
  opts = opts || {};
  css();
  var cv = document.createElement("canvas"); cv.width = 720; cv.height = 1280;
  var gl = cv.getContext("webgl", { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false, alpha: false });
  if (!gl) throw new Error("WebGL");
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  function prog(fs, names) {
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "a_p"); gl.bindAttribLocation(p, 1, "a_t"); gl.bindAttribLocation(p, 2, "a_u"); gl.bindAttribLocation(p, 3, "a_i");
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
    var u = {}; names.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { p: p, u: u };
  }
  var PM = prog(FS_MAIN, ["s_src", "s_mask", "u_px", "u_res", "u_rad", "u_br", "u_ct", "u_sat", "u_warm", "u_fade", "u_sm", "u_skin", "u_vig", "u_grain", "u_to", "u_seed", "u_tint"]);
  var PO = prog(FS_OV, ["s_ov", "s_src", "u_col", "u_mode", "u_op"]);
  function tex() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; }
  var tSrc = tex(), tMask = tex(), tHair = tex(), tMake = tex();
  gl.bindTexture(gl.TEXTURE_2D, tMask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  // buffers: the full picture, the face (+ a fixed ring around it), the beard under the jaw
  var bQuad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bQuad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, 0, 0, 0, 1, -1, 1, 1, 0, 0, 0, -1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0]), gl.STATIC_DRAW);
  var NV = 468 + 36, vFace = new Float32Array(NV * 7), vExt = new Float32Array(42 * 7);
  var bFace = gl.createBuffer(), bExt = gl.createBuffer();
  var idx = []; for (var i = 0; i < TRI.length; i++) idx.push(TRI[i]);
  var NTRI = idx.length;
  for (var k = 0; k < 36; k++) { var a = OVAL[k], b = OVAL[(k + 1) % 36], ra = 468 + k, rb = 468 + (k + 1) % 36; idx.push(a, b, rb, a, rb, ra); }
  var iFace = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iFace); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  var NFACE = idx.length, ie = []; for (k = 0; k < 20; k++) ie.push(k, k + 1, 22 + k, k, 22 + k, 21 + k);
  var iExt = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iExt); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ie), gl.STATIC_DRAW);
  function attrs() { [0, 1, 2, 3].forEach(function (l) { gl.enableVertexAttribArray(l); }); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 28, 8); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 28, 16); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 28, 24); }
  function upload(t, src) { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }

  var E = {
    canvas: cv, id: "none", f: BY.none, color: 0, src: null, still: false, running: false, lm: null, lost: 99, onFace: null, faceOk: false,
    dets: 0, detMs: 0
  };
  var W = 720, H = 1280, sm = null, lastT = 0, skip = 0;
  function srcSize(s) { return s.videoWidth ? [s.videoWidth, s.videoHeight] : [s.naturalWidth || s.width, s.naturalHeight || s.height]; }
  function fitSize() {
    var z = srcSize(E.src); if (!z[0] || !z[1]) return false;
    var cap = E.still ? 1600 : (opts.cap || 1280), sc = Math.min(1, cap / Math.max(z[0], z[1]));
    var w = Math.round(z[0] * sc), h = Math.round(z[1] * sc);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    W = w; H = h; return true;
  }
  // landmarks: smooth small shakes away, follow quick moves at once
  function takeLm(f) {
    var n = 468, a = new Float32Array(n * 2);
    for (var i = 0; i < n; i++) { a[2 * i] = f[i].x * W; a[2 * i + 1] = f[i].y * H; }
    if (!sm || E.still) { sm = a; return; }
    var d = 0; for (i = 0; i < n * 2; i += 6) d += Math.abs(a[i] - sm[i]);
    d /= n / 3 * 1; var fw = Math.abs(a[454 * 2] - a[234 * 2]) || 1, sp = d / fw;
    var al = sp > 0.02 ? 0.9 : sp > 0.007 ? 0.6 : 0.35;
    for (i = 0; i < n * 2; i++) sm[i] += (a[i] - sm[i]) * al;
  }
  function detect() {
    if (!LM || !E.f.face || E.still) return;
    if (skip > 0) { skip--; return; }
    var t = performance.now(); if (t <= lastT) t = lastT + 1; lastT = t;
    var r; try { r = LM.detectForVideo(E.src, t); } catch (e) { return; }
    var ms = performance.now() - t; E.detMs = E.detMs ? E.detMs * 0.9 + ms * 0.1 : ms; E.dets++;
    if (E.detMs > 30) skip = 1;
    var f = r && r.faceLandmarks && r.faceLandmarks[0];
    if (f && f.length >= 468) { takeLm(f); E.lost = 0; } else E.lost++;
    var ok = E.lost < 8;
    if (!ok) sm = null;
    if (ok !== E.faceOk) { E.faceOk = ok; if (E.onFace) E.onFace(ok); }
  }
  // ---- shape changes (in pixels) ----
  function warpPts(p, wp) {
    var q = new Float32Array(p);
    if (!wp) return q;
    var lx = p[468], ly = p[469], rx = p[908], ry = p[909];   // 234 and 454
    var cx = (lx + rx) / 2, cy = (ly + ry) / 2, fw = Math.hypot(rx - lx, ry - ly) || 1;
    var ux = (rx - lx) / fw, uy = (ry - ly) / fw;   // right
    var vx = uy, vy = -ux;                           // up (screen y goes down)
    if ((p[20] - p[304]) * vx + (p[21] - p[305]) * vy < 0) { vx = -vx; vy = -vy; }   // 10 above 152
    var fh = Math.hypot(p[20] - p[304], p[21] - p[305]) || 1, i;
    if (wp.slim) {
      for (i = 0; i < 468; i++) {
        var dx = q[2 * i] - cx, dy = q[2 * i + 1] - cy;
        var a = (dx * ux + dy * uy), b = (dx * vx + dy * vy) / (fh / 2);
        var w = Math.min(1, Math.max(0, (0.4 - b) / 0.9)); w = w * w * (3 - 2 * w);
        var na = a * (1 - wp.slim * w);
        q[2 * i] += (na - a) * ux; q[2 * i + 1] += (na - a) * uy;
      }
    }
    function bulge(ids, k, rf) {
      var ex = 0, ey = 0; ids.forEach(function (j) { ex += p[2 * j]; ey += p[2 * j + 1]; }); ex /= ids.length; ey /= ids.length;
      var ew = Math.hypot(p[2 * ids[0]] - p[2 * ids[8]], p[2 * ids[0] + 1] - p[2 * ids[8] + 1]), R = ew * rf;
      for (var j = 0; j < 468; j++) {
        var dx = q[2 * j] - ex, dy = q[2 * j + 1] - ey, d = Math.hypot(dx, dy);
        if (d >= R) continue;
        var t = 1 - (d / R) * (d / R), s = 1 + k * t * t;
        q[2 * j] = ex + dx * s; q[2 * j + 1] = ey + dy * s;
      }
    }
    if (wp.eyes) { bulge(EYE_L, wp.eyes, 1.25); bulge(EYE_R, wp.eyes, 1.25); }
    if (wp.nose) {
      var nx = (p[196] + p[654]) / 2, ny = (p[197] + p[655]) / 2, nw = Math.hypot(p[654] - p[196], p[655] - p[197]), R = nw * 1.15;
      for (i = 0; i < 468; i++) {
        var ddx = q[2 * i] - nx, ddy = q[2 * i + 1] - ny, dd = Math.hypot(ddx, ddy);
        if (dd >= R) continue;
        var tt = 1 - (dd / R) * (dd / R), along = ddx * ux + ddy * uy, sh = -along * wp.nose * tt * tt;
        q[2 * i] += sh * ux; q[2 * i + 1] += sh * uy;
      }
    }
    return q;
  }
  function put(v, o, x, y, tx, ty, u, uu, inn) { v[o] = x / W * 2 - 1; v[o + 1] = 1 - y / H * 2; v[o + 2] = tx / W; v[o + 3] = ty / H; v[o + 4] = u; v[o + 5] = uu; v[o + 6] = inn; }
  function buildFace(p, q) {
    for (var i = 0; i < 468; i++) put(vFace, i * 7, q[2 * i], q[2 * i + 1], p[2 * i], p[2 * i + 1], UV[2 * i], UV[2 * i + 1], 1);
    var cx = 0, cy = 0; OVAL.forEach(function (j) { cx += p[2 * j]; cy += p[2 * j + 1]; }); cx /= 36; cy /= 36;
    OVAL.forEach(function (j, k) { var x = cx + (p[2 * j] - cx) * 1.5, y = cy + (p[2 * j + 1] - cy) * 1.5; put(vFace, (468 + k) * 7, x, y, x, y, UV[2 * j], UV[2 * j + 1], 0); });
    var nx = q[2], ny = q[3], ox = p[2], oy = p[3], nu = UV[2], nv = UV[3];   // nose tip (1)
    JAW.forEach(function (j, k) {
      var e = 0.05 + 0.2 * Math.pow(Math.sin(Math.PI * k / 20), 1.5);
      put(vExt, k * 7, q[2 * j], q[2 * j + 1], p[2 * j], p[2 * j + 1], UV[2 * j], UV[2 * j + 1], 1);
      put(vExt, (21 + k) * 7, q[2 * j] + (q[2 * j] - nx) * e, q[2 * j + 1] + (q[2 * j + 1] - ny) * e, p[2 * j] + (p[2 * j] - ox) * e, p[2 * j + 1] + (p[2 * j + 1] - oy) * e,
        UV[2 * j] + (UV[2 * j] - nu) * e, UV[2 * j + 1] + (UV[2 * j + 1] - nv) * e, 0);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, bFace); gl.bufferData(gl.ARRAY_BUFFER, vFace, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bExt); gl.bufferData(gl.ARRAY_BUFFER, vExt, gl.DYNAMIC_DRAW);
  }
  function setMain(skin, rad) {
    var L = lookOf(E.f), u = PM.u;
    gl.useProgram(PM.p);
    gl.uniform1i(u.s_src, 0); gl.uniform1i(u.s_mask, 1);
    gl.uniform2f(u.u_px, 1 / W, 1 / H); gl.uniform2f(u.u_res, W, H); gl.uniform1f(u.u_rad, rad);
    gl.uniform1f(u.u_br, L.br || 0); gl.uniform1f(u.u_ct, L.ct == null ? 1 : L.ct); gl.uniform1f(u.u_sat, L.sat == null ? 1 : L.sat);
    gl.uniform1f(u.u_warm, L.warm || 0); gl.uniform1f(u.u_fade, L.fade || 0); gl.uniform1f(u.u_sm, L.sm || 0); gl.uniform1f(u.u_skin, skin);
    gl.uniform1f(u.u_vig, L.vig || 0); gl.uniform1f(u.u_grain, L.grain || 0); gl.uniform1f(u.u_to, L.to || 0); gl.uniform1f(u.u_seed, (performance.now() % 1000) / 7);
    var t = L.tint || [1, 1, 1]; gl.uniform3f(u.u_tint, t[0], t[1], t[2]);
  }
  function overlay(tx, mode, col, op, withExt) {
    gl.useProgram(PO.p); var u = PO.u;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tx); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.s_ov, 2); gl.uniform1i(u.s_src, 0); gl.uniform3f(u.u_col, col[0], col[1], col[2]); gl.uniform1f(u.u_mode, mode); gl.uniform1f(u.u_op, op);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, bFace); attrs(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iFace); gl.drawElements(gl.TRIANGLES, NTRI, gl.UNSIGNED_SHORT, 0);
    if (withExt) { gl.bindBuffer(gl.ARRAY_BUFFER, bExt); attrs(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iExt); gl.drawElements(gl.TRIANGLES, 120, gl.UNSIGNED_SHORT, 0); }
    gl.disable(gl.BLEND);
  }
  function draw() {
    if (!E.src || !fitSize()) return;
    gl.viewport(0, 0, W, H);
    gl.activeTexture(gl.TEXTURE0);
    try { upload(tSrc, E.src); } catch (e) { return; }
    var f = E.f, face = f.face && sm && E.lost < 8;
    var p = face ? sm : null, fw = p ? Math.hypot(p[908] - p[468], p[909] - p[469]) : 0;
    // 1) the whole picture with its colours
    setMain(0, 3);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tMask); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tSrc);
    gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); attrs(); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!face) return;
    var q = warpPts(p, f.warp);
    buildFace(p, q);
    // 2) the face again: new shape and/or smoother skin
    if (f.warp || f.skin) {
      setMain(f.skin || 0, Math.max(2.5, fw * 0.011));
      gl.bindBuffer(gl.ARRAY_BUFFER, bFace); attrs(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iFace); gl.drawElements(gl.TRIANGLES, NFACE, gl.UNSIGNED_SHORT, 0);
    }
    // 3) beard / make-up on top
    if (f.hair) overlay(tHair, 0, HAIR[E.color][1], 1, true);
    if (f.lips || f.blush) overlay(tMake, 1, [1, 1, 1], f.id === "glam" ? 0.75 : 0.85, false);
  }
  function loop() {
    if (!E.running) return;
    var s = E.src;
    if (s && s.readyState >= 2 && s.videoWidth) { fitSize(); detect(); draw(); }
    if (s && s.requestVideoFrameCallback && !E.raf) s.requestVideoFrameCallback(loop); else requestAnimationFrame(loop);
  }
  E.setSource = function (s, still, lmCopy) {
    E.src = s; E.still = !!still;
    if (still) { sm = lmCopy ? new Float32Array(lmCopy) : null; E.lost = sm ? 0 : 99; fitSize(); }
  };
  E.landmarks = function () { return sm ? new Float32Array(sm) : null; };
  E.size = function () { return [W, H]; };
  // pick a filter; face filters first download the face model (progress 0-100)
  E.setFilter = function (id, o) {
    o = o || {};
    var f = BY[id] || BY.none;
    if (o.color != null) E.color = o.color;
    var prep = function () {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (f.skin) { gl.bindTexture(gl.TEXTURE_2D, tMask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skinData()); }
      if (f.hair) { gl.bindTexture(gl.TEXTURE_2D, tHair); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hairData(f.hair)); }
      if (f.lips || f.blush) { gl.bindTexture(gl.TEXTURE_2D, tMake); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, makeupData(f.lips ? 1 : 0, f.blush ? 1 : 0)); }
      E.id = f.id; E.f = f;
      if (E.still && f.face && !sm) return E.detectStill().then(function () { E.render(); });
      E.render();
    };
    if (!f.face) return Promise.resolve(prep());
    return loadFace(o.progress).then(prep);
  };
  E.detectStill = function () {
    if (!LM || !E.src) return Promise.resolve(false);
    return setMode("IMAGE").then(function () {
      fitSize();
      var r; try { r = LM.detect(E.src); } catch (e) { r = null; }
      var f = r && r.faceLandmarks && r.faceLandmarks[0];
      if (f && f.length >= 468) { sm = null; takeLm(f); E.lost = 0; } else { sm = null; E.lost = 99; }
      return setMode("VIDEO").then(function () { return !!sm; });
    });
  };
  E.render = function () { if (E.src && (E.still || (E.src.readyState >= 2))) draw(); };
  E.start = function () { if (E.running) return; E.running = true; loop(); };
  E.stop = function () { E.running = false; };
  E.destroy = function () { E.running = false; E.src = null; try { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } catch (e) {} };
  return E;
}

// ---------------- the camera screen (photo for a post or a story) ----------------
var ICO = {
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  flip: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 8h-3.2l-1.6-2.4H8.8L7.2 8H4a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 4 19h16a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 20 8z"/><path d="M15 12.2a3.2 3.2 0 0 0-5.6-1.4M9 15a3.2 3.2 0 0 0 5.6 1.4"/><path d="M9.3 9.2v1.8h1.8M14.7 17.6v-1.8h-1.8"/></svg>',
  gal: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>'
};
function readImage(file) {
  return new Promise(function (res, rej) {
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var w = im.naturalWidth, h = im.naturalHeight, s = Math.min(1, 1600 / Math.max(w, h));
      var c = document.createElement("canvas"); c.width = Math.round(w * s); c.height = Math.round(h * s);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c);
    };
    im.onerror = function () { URL.revokeObjectURL(u); rej(new Error("image")); };
    im.src = u;
  });
}
function toast(m) { if (window.toast) window.toast(m); }
function camera(opt) {
  opt = opt || {};
  css();
  return new Promise(function (resolve) {
    var eng; try { eng = Engine(); } catch (e) { toast(T("Filters are not supported on this phone.")); resolve(opt.file || null); return; }
    var root = document.createElement("div"); root.className = "tvfx-cam";
    root.innerHTML = '<div class="tvfx-view"></div>' +
      '<div class="tvfx-top"><button type="button" class="tvfx-rb" data-k="x" aria-label="Close">' + ICO.x + '</button><button type="button" class="tvfx-rb" data-k="flip" aria-label="Flip">' + ICO.flip + '</button></div>' +
      '<div class="tvfx-msg hide"></div>' +
      '<div class="tvfx-bot">' + colorsHTML(0, false) + stripHTML("none") +
      '<div class="tvfx-ctl"><button type="button" class="tvfx-rb" data-k="gal" aria-label="Gallery">' + ICO.gal + '</button><button type="button" class="tvfx-shut" data-k="shot" aria-label="Photo"></button><span class="tvfx-rb hide"></span></div>' +
      '<div class="tvfx-done hide"><button type="button" class="tvfx-re" data-k="re">' + (opt.file ? "Cancel" : "Retake") + '</button><button type="button" class="tvfx-use" data-k="use">Use photo</button></div></div>' +
      '<input type="file" accept="image/*" hidden>';
    document.body.appendChild(root);
    var view = root.querySelector(".tvfx-view"), msg = root.querySelector(".tvfx-msg"), inp = root.querySelector("input");
    view.appendChild(eng.canvas);
    var vid = document.createElement("video"); vid.muted = true; vid.playsInline = true; vid.setAttribute("playsinline", ""); vid.autoplay = true;
    vid.style.cssText = "position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none";
    root.appendChild(vid);   // phones only update a video's frames while it is on the page
    var stream = null, facing = "user", still = null, mirror = false, cur = "none", busy = false, done = false, gen = 0;
    function say(t) { msg.textContent = t || ""; msg.classList.toggle("hide", !t); }
    function mode(isStill) {
      root.querySelector(".tvfx-ctl").classList.toggle("hide", isStill);
      root.querySelector(".tvfx-done").classList.toggle("hide", !isStill);
      root.querySelector('[data-k="flip"]').classList.toggle("hide", isStill);
      view.classList.toggle("fit", isStill && !mirror);
    }
    function setMirror(m) { mirror = m; eng.canvas.style.transform = m ? "scaleX(-1)" : ""; }
    eng.onFace = function (ok) { say(ok || !BY[cur].face ? "" : T("Show your face to the camera")); };
    // (a photo picked while the camera is still starting wins: the late camera is switched off)
    function startCam() {
      var g = ++gen;
      stopCam();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("no camera"));
      return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } } }).then(function (s) {
        if (g !== gen || done) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s; vid.srcObject = s;
        return vid.play().catch(function () {}).then(function () {
          if (g !== gen || done) return;
          still = null; setMirror(facing === "user"); eng.setSource(vid, false); eng.start(); mode(false);
        });
      });
    }
    function stopCam() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; vid.srcObject = null; }
    function close(file) {
      if (done) return; done = true;
      eng.stop(); stopCam(); eng.destroy(); root.remove(); release();
      resolve(file || null);
    }
    function showStill(c, mirrored, lm) {
      gen++; eng.stop(); still = c; setMirror(!!mirrored);
      eng.setSource(c, true, lm); mode(true);
      if (BY[cur].face && !lm) { eng.detectStill().then(function (ok) { say(ok ? "" : T("Show your face to the camera")); eng.render(); }); }
      else { say(""); eng.render(); }
    }
    function pick(id, o) {
      if (busy) return; busy = true; cur = id;
      root.querySelectorAll(".tvfx-b").forEach(function (b) { b.classList.toggle("on", b.dataset.fx === id); });
      root.querySelector(".tvfx-hc").classList.toggle("hide", !BY[id].hair);
      if (BY[id].face && !LM) say(T("Loading filters…"));
      eng.setFilter(id, Object.assign({ progress: function (p) { setLoading(root, id, p); if (p < 100) say(T("Loading filters…") + " " + Math.round(p) + "%"); } }, o || {})).then(function () {
        setLoading(root, id, null);
        var noFace = BY[id].face && (still ? !eng.landmarks() : !eng.faceOk);
        say(noFace ? T("Show your face to the camera") : "");
        busy = false;
      }).catch(function (e) {
        setLoading(root, id, null); busy = false; say(""); toast(T(e && e.unsupported ? "Filters are not supported on this phone." : "Filters could not load. Check your internet and try again."));
        pick("none");
      });
    }
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-fx]"); if (b) { pick(b.dataset.fx); return; }
      if ((b = e.target.closest("[data-hc]"))) { eng.color = +b.dataset.hc; root.querySelectorAll(".tvfx-c").forEach(function (x) { x.classList.toggle("on", x === b); }); if (still) eng.render(); return; }
      b = e.target.closest("[data-k]"); if (!b) return;
      var k = b.dataset.k;
      if (k === "x") close(null);
      else if (k === "flip") { facing = facing === "user" ? "environment" : "user"; startCam().catch(function () {}); }
      else if (k === "gal") inp.click();
      else if (k === "shot") {
        if (!vid.videoWidth) return;
        var z = eng.size(), c = document.createElement("canvas"); c.width = z[0]; c.height = z[1];
        c.getContext("2d").drawImage(vid, 0, 0, z[0], z[1]);
        var lm = eng.faceOk ? eng.landmarks() : null;
        stopCam(); showStill(c, facing === "user", lm);
      }
      else if (k === "re") { if (opt.file) close(null); else startCam().catch(function () { inp.click(); }); }
      else if (k === "use") {
        eng.render();
        var z2 = eng.size(), out = document.createElement("canvas"); out.width = z2[0]; out.height = z2[1];
        var cx = out.getContext("2d"); if (mirror) { cx.translate(z2[0], 0); cx.scale(-1, 1); } cx.drawImage(eng.canvas, 0, 0);
        out.toBlob(function (bl) { close(bl ? new File([bl], "photo.jpg", { type: "image/jpeg" }) : null); }, "image/jpeg", 0.92);
      }
    });
    inp.onchange = function () { var f = inp.files && inp.files[0]; inp.value = ""; if (!f) return; readImage(f).then(function (c) { stopCam(); showStill(c, false, null); }).catch(function () {}); };
    if (opt.file) readImage(opt.file).then(function (c) { showStill(c, false, null); }).catch(function () { close(null); });
    else startCam().catch(function () { mode(true); inp.click(); });
  });
}

window.TVFX = {
  v: VER, list: LIST, hair: HAIR, Engine: Engine, loadFace: loadFace, release: release,
  stripHTML: stripHTML, colorsHTML: colorsHTML, setLoading: setLoading, css: css,
  camera: function (o) { return camera(o); },
  edit: function (file) { return camera({ file: file }); },
  needsFace: function (id) { return !!(BY[id] && BY[id].face); },
  isHair: function (id) { return !!(BY[id] && BY[id].hair); },
  _tex: { hair: hairData, makeup: makeupData, skin: skinData }
};
})();
