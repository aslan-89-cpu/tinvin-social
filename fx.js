/* TinVin camera filters: photos, stories and LIVE (v2).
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
var UV = (function () { var q = u16("/n/zWAGA13P+f8tla3sshwmADHn6f3KA4H9UmSpKhp78fwaw/3/mugGAl+QBgHJVAYAeUgGAwk7+fwJO/n9IS/5/1kf+f1JD/n/4N/R/4G9JeRRt2xrwvq1dJZe5VkSWpU8tl1BGYZyzZKaYYVjup75eZ6e/URmnQ0x6pW8/1ZaaZUEotEfYnzcbnJm+NdCbFlswd8R4f1lhed9RlXC/VyRqXVVLc7NRw207Uf5fr0WZfM5zPHz8eP1Bfa+2ZnmLCG6Nc91rXHfjRsp3vnsagFNWlLfgS+60VytizpRyh7JzZGelwFqgTTsRF0VXcVttBHVLashhJ05zZElO7kZiuixs0G/LYvi3EmKBvthUWuHcOpvEUF2Wz8g6UbNdLKO4Dnl0VWNy21Q6bHxT/3GAa1pjWE4tZyBLVGdZTsV1X3FgbsFOwnPBTrN5wU5Ad4c46niGQxx5OkgeeZ1LGHkCTo1tAk4tbeVLVGzESRZrqkfdY0VckgOhcPp/e2vHafpN3WhVTNR3AmY4bP1pjHb+Z0NfzoalVQGBY2n6c/89MdpwSm3MzFNTvkZmR0AVcQK9BW7qz4ZpHuT5Sd6ZDDiIkKxp3ZnUQQGlfG3hj8Zyi3a2Ld2KTz/1iklJRog0VQ6KZ16DjSJmPZH2eRyYcjDgeZ06q6agfQZwmGfOg/wEM5kebV6UoWWBczdEfp9qcCV7RQgLW0Zr4px4dod+Lj1jOL4yBiuIG5F1AS9+Qmkik6rBYuodsH2ta+Nhzn2lLDKam1GPmuZXcplmZS9KGTBVaVVuUQ6pUQoaKURbIQGANc/+f6kLvV3mmalkvZoOaeKb6zFrqH9jQaOvXd+k5lcGpZtRQ6QpTQej4g5QrilNz5z/f65hdGo0YBhyFW9Bdx1h+n8CpulJGC7VVa0lxXD7GNcgQzWlaEigonRWjPh/TBccYGgTPR2OYttyAk6xcp1LdXLASOBx60QVbrI7I2h4UJZmpVF0ZIJSLF4JVnc/D2boc0OUt2/eo4lqnKHUacFOXzoBUeB3t6VOaRcy/3+5h6l6ro7+f3OPnm6kgfh/ESL6f6Mt4HRJLjRYK0EAYQ1t0V9GONdR5G1uW05ll0vgYJ9yNCM2acR9X1CFOaha/S8VU8dLaTCMWp9HDElCIjpRNlbzWgxukoiddI1z5m/rcKB3V3gqai6qhmBerRdYCq4ZUHutlUizqsI9AZ5dGv+HgkRPk0JMG5FbVe2Qzl3pkmFlU5WNa/uW7wHrhNVuNG5pdVqFNXlKdOF5qG/td+dxGm/qasd74G+DexJsK201nGJwfpo3c32ZKkq6odRG+qKShC6H1bWGnraGFG0k5fC+UqIll0apRJZasC2Xr7lhnEubp5iep+6nQaFnp0CuGae8s3qlkMDVlliaOihLuNifyOScmULK0JvdpCt3O4d/WZ6G31Fqj79X25VdVbSMs1E8kjtR9p+bRVeD5XPdgwZ5A758rz+ZhosBkpBzIZRkdxy5y3c2hBeAramStyC07LSp1GLOaY2KsoybZ6U6paRNxO4XRaiOW237iktqN54nToqbSU4SuWC60ZPUbzSd9rftnX2+I6tN4STFmsSyoo3POMVPs6PTo7jxhnRVnI3bVMWTfFMAjoBrpZxYTtKYIEurmFlOOopfcZ+RwU49jMFOTIbBTrqIijgVh4ZD44Y6SOGGnUvnhgJOcpICTtKS5Uurk8RJ6ZSqRyScLlxt/KFwOJb6TSKXVUwriAFmx5MAanOJ/WemoNKGY6oJgZ6WAXQAwjHakbVpzDSsUL60mUFA6o4Cvf+R58+SlhXkB7bemfPHiJBVlt+ZLL4BpXmS9o9HjaN2SdLdirDA9oq4tkmIx6oRio+hh43RmUmRAoYomI3P33ljxaqmVoLxb2SY1YMD+zOZ0JJ6lF2aiXPIu36fhI8he7r3C1u7lOKcqImffs7CYjhBzQYrduSQdfvQfkKX3ZOqM53jHUqCqWsxnt59WtMxmmSuj5oZqHKZmZovSuTPVWlpkTEOVq4KGta7WyFCouaZVpu9mvOW45sVzmuogJxBo1Ci36QZqAalZK5DpNayB6Md8VCu1rLPnIyVOmDnjRVvvogdYRK2Fi4lqqolIY/tGCjfQzVal0igWYtljOOfaBPB4o1iJI0CTk6NnUuKjcBIH47rROeRpDvbl3dQaZmlUYubglLGoSVWhMAQZheMYZREkOKjdpWcoSuWwU6cxQFRFojDpZ+WEDJThbSOZ5GrgRSLRS7CpyZB+p4NbSSgPTghruVti6RKZWS042BQjS0jzZbJfZqvgjlOpfcv4qzIS5TPi1pZuAtJu906Ucap+1rwkZ6IaIudcxCQ83AwiEh41JUxqnmfXq3opwmu5696rWu3s6o9wgGeouX+h327UJO9sxyRoartkCyi65KXmlqVZJQNlxD+64QzkTpul4pmhcyGMXQehqhvEojnceeQ7GoshNxveIQQbNaSNZyJj8uavYypmdW1uqErufqi"), a = new Float32Array(q.length); for (var i = 0; i < q.length; i++) a[i] = q[i] / 65535; return a; })();
var OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
var JAW = [234, 93, 132, 58, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288, 361, 323, 454];
var EYE_L = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
var EYE_R = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
var BROW_L = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46], BROW_R = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];
var LIP_O = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
var LIP_I = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
// texture space for face pictures: x = (u + 0.1) / 1.2, y = (1.05 - v) / 1.2 (a little room around the face, for beards)
var U0 = -0.1, V1 = 1.05, UR = 1.2;

// ---------------- the 20 filters ----------------
var HAIR = [["#1d1612", [0.12, 0.09, 0.07]], ["#3b2618", [0.23, 0.15, 0.09]], ["#6b4426", [0.42, 0.27, 0.15]], ["#a27b4a", [0.64, 0.48, 0.28]], ["#8f8b86", [0.56, 0.55, 0.53]]];
var LIST = [
  { id: "none", n: "Normal" },
  // live stickers that follow the face (drawn by TinVin, see "live stickers" below)
  { id: "flowers", n: "Flower crown", face: 1, ar: 1, skin: 0.55, look: { br: 0.02, sat: 1.06 } },
  { id: "crown", n: "Royal crown", face: 1, ar: 1, skin: 0.5, look: { sat: 1.06, warm: 0.02 } },
  { id: "cat", n: "Cat", face: 1, ar: 1, skin: 0.5 },
  { id: "puppy", n: "Puppy", face: 1, ar: 1 },
  { id: "bunny", n: "Bunny", face: 1, ar: 1, skin: 0.55, look: { br: 0.02 } },
  { id: "shades", n: "Sunglasses", face: 1, ar: 1, look: { ct: 1.05, sat: 1.06 } },
  { id: "heartglass", n: "Heart glasses", face: 1, ar: 1, skin: 0.5 },
  { id: "butterfly", n: "Butterflies", face: 1, ar: 1, skin: 0.6, look: { br: 0.03, sat: 1.08 } },
  { id: "love", n: "Love", face: 1, ar: 1, skin: 0.5, look: { tint: [1.04, 0.97, 1] } },
  { id: "angel", n: "Angel", face: 1, ar: 1, skin: 0.7, look: { br: 0.04, sm: 0.2 } },
  // live effects on the whole picture (no face needed)
  { id: "sparkle", n: "Sparkle", ar: 1, look: { br: 0.03, sat: 1.1, sm: 0.3 }, sw: "radial-gradient(circle at 50% 45%,#fff,#ffe9a8 28%,#8a63d2 75%)" },
  { id: "dreamy", n: "Dreamy", ar: 1, look: { br: 0.05, sat: 1.04, sm: 0.45, fade: 0.06, warm: 0.02 }, sw: "radial-gradient(circle at 30% 30%,#fff 0 10%,transparent 22%),radial-gradient(circle at 70% 65%,#fff 0 8%,transparent 20%),linear-gradient(140deg,#ffd9ec,#b9a6ff)" },
  { id: "neon", n: "Neon", look: { ct: 1.12, sat: 1.15, fx: 1 }, sw: "linear-gradient(140deg,#2a0a55,#ff2fb0 50%,#38f0ff)" },
  { id: "sunset", n: "Sunset", look: { ct: 1.04, sat: 1.1, warm: 0.05, fx: 2, vig: 0.2 }, sw: "linear-gradient(180deg,#5b2a86,#e4546b 45%,#ffb347 70%,#ffe28a)" },
  { id: "retro", n: "Retro 90s", look: { ct: 0.96, sat: 0.9, fade: 0.07, grain: 0.09, vig: 0.3, fx: 3 }, sw: "repeating-linear-gradient(180deg,rgba(0,0,0,.28) 0 2px,transparent 2px 5px),linear-gradient(140deg,#ff6a6a,#8b8bd8 55%,#39c0b0)" },
  { id: "beard", n: "Beard & mustache", face: 1, hair: "full" },
  { id: "stache", n: "Mustache", face: 1, hair: "stache" },
  { id: "beardonly", n: "Stubble", face: 1, hair: "stubble" },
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
function iconOf(f) { return IC[f.id] || (f.ar ? '<img alt="" width="46" height="46" src="' + thumb(f.id) + '">' : ""); }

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
  ".tvfx-zoom{display:flex;justify-content:center;width:max-content;margin:0 auto 10px;gap:4px;padding:4px;border-radius:99px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.12)}",
  ".tvfx-zoom.hide{display:none}",
  ".tvfx-zoom button{min-width:36px;height:36px;padding:0 6px;border-radius:99px;border:0;background:transparent;color:#fff;font:800 12px system-ui,-apple-system,sans-serif;cursor:pointer;transition:background .2s,color .2s,transform .2s}",
  ".tvfx-zoom button.on{background:rgba(0,0,0,.6);color:#ffe39a;transform:scale(1.1);box-shadow:0 0 0 1px rgba(232,195,106,.55)}",
  ".tvfx-cam .tvfx-view{touch-action:none}",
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

// filter row: Normal, stickers | effects | face shapes | colours
function stripHTML(cur) {
  css();
  var h = '<div class="tvfx-strip" translate="yes">';
  LIST.forEach(function (f, i) {
    if (f.id === "sparkle" || f.id === "beard" || f.id === "bright") h += '<span class="tvfx-sep"></span>';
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
function toC(p, S) { return [(p[0] - U0) / UR * S, (V1 - p[1]) / UR * S]; }
function fillPoly(ctx, a, S) { ctx.beginPath(); a.forEach(function (p, k) { var c = toC(p, S); if (k) ctx.lineTo(c[0], c[1]); else ctx.moveTo(c[0], c[1]); }); ctx.closePath(); ctx.fill(); }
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
// Beard and mustache, barbershop style: clean cut lines, dense combed hair. Drawn in the face's own map.
// Beard picture (1024x1024, raw pixels): R = light and shade of the hair, A = where the hair is.
function hairData(style) {
  if (TEX["h" + style]) return TEX["h" + style];
  var S = 1024, cv = document.createElement("canvas"); cv.width = cv.height = S;
  var ctx = cv.getContext("2d"), R = rng(11);
  function X(u) { return (u - U0) / UR * S; }
  function Y(v) { return (V1 - v) / UR * S; }
  function grey(g, a) { return "rgba(" + g + "," + g + "," + g + "," + a + ")"; }
  // a shape given for the face's left half, closed by its mirror image: [start], then curves [c1u,c1v,c2u,c2v,u,v]
  function mirrored(path, start, curves) {
    path.moveTo(X(start[0]), Y(start[1]));
    curves.forEach(function (c) { path.bezierCurveTo(X(c[0]), Y(c[1]), X(c[2]), Y(c[3]), X(c[4]), Y(c[5])); });
    for (var i = curves.length - 1; i >= 0; i--) {
      var c = curves[i], to = i ? curves[i - 1].slice(4) : start;
      path.bezierCurveTo(X(1 - c[2]), Y(c[3]), X(1 - c[0]), Y(c[1]), X(1 - to[0]), Y(to[1]));
    }
    path.closePath();
  }
  // short combed hairs inside the shape, each following flow(u, v) = angle
  function hairs(path, n, len, width, flow, lo, hi, alpha) {
    ctx.save(); ctx.clip(path); ctx.lineCap = "round";
    var b = [];
    for (var k = 0; k < 6; k++) b.push(new Path2D());
    for (var j = 0; j < n; j++) {
      var x = R() * S, y = R() * S;
      if (!ctx.isPointInPath(path, x, y)) continue;
      var a = flow(x / S * UR + U0, V1 - y / S * UR) + (R() - 0.5) * 0.35, l = len * (0.6 + 0.8 * R()), p = b[(R() * 6) | 0];
      p.moveTo(x, y); p.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    }
    b.forEach(function (p, k) { ctx.strokeStyle = grey(Math.round(lo + (hi - lo) * k / 5), alpha); ctx.lineWidth = width; ctx.stroke(p); });
    ctx.restore();
  }
  function down(u) { return Math.PI / 2 + (0.5 - u) * 1.1; }
  function side(u) { var sd = u < 0.5 ? 1 : -1, off = Math.min(1, Math.abs(u - 0.5) / 0.2); return Math.PI / 2 + sd * (0.55 + 0.75 * off); }
  var i, stache = new Path2D();
  // beard: a sharp cheek line from the sideburn to the mouth corner, round under the jaw
  var beard = new Path2D();
  beard.moveTo(X(-0.07), Y(0.6)); beard.lineTo(X(-0.09), Y(0.3));
  beard.bezierCurveTo(X(-0.02), Y(0.08), X(0.22), Y(-0.13), X(0.5), Y(-0.13));
  beard.bezierCurveTo(X(0.78), Y(-0.13), X(1.02), Y(0.08), X(1.09), Y(0.3));
  beard.lineTo(X(1.07), Y(0.6));
  beard.bezierCurveTo(X(1.01), Y(0.55), X(0.98), Y(0.45), X(0.91), Y(0.41));
  beard.bezierCurveTo(X(0.83), Y(0.365), X(0.73), Y(0.385), X(0.665), Y(0.365));
  beard.bezierCurveTo(X(0.64), Y(0.355), X(0.615), Y(0.33), X(0.622), Y(0.295));
  beard.bezierCurveTo(X(0.615), Y(0.245), X(0.57), Y(0.225), X(0.5), Y(0.232));
  beard.bezierCurveTo(X(0.43), Y(0.225), X(0.385), Y(0.245), X(0.378), Y(0.295));
  beard.bezierCurveTo(X(0.385), Y(0.33), X(0.36), Y(0.355), X(0.335), Y(0.365));
  beard.bezierCurveTo(X(0.27), Y(0.385), X(0.17), Y(0.365), X(0.09), Y(0.41));
  beard.bezierCurveTo(X(0.02), Y(0.45), X(-0.01), Y(0.55), X(-0.07), Y(0.6));
  beard.closePath();
  if (style === "stache") {
    // handlebar: full under the nose, thin curled tips
    mirrored(stache, [0.5, 0.385], [
      [0.45, 0.415, 0.385, 0.39, 0.352, 0.338], [0.33, 0.305, 0.29, 0.31, 0.285, 0.37],
      [0.25, 0.305, 0.3, 0.25, 0.37, 0.285], [0.42, 0.31, 0.455, 0.335, 0.5, 0.325]]);
  } else {
    // trimmed mustache that runs into the beard
    mirrored(stache, [0.5, 0.388], [
      [0.45, 0.408, 0.395, 0.385, 0.365, 0.335], [0.35, 0.31, 0.34, 0.285, 0.345, 0.262],
      [0.375, 0.285, 0.39, 0.315, 0.42, 0.325], [0.445, 0.34, 0.475, 0.34, 0.5, 0.328]]);
  }
  var chin = new Path2D();
  chin.moveTo(X(0.343), Y(0.3));
  chin.bezierCurveTo(X(0.32), Y(0.17), X(0.36), Y(0.03), X(0.5), Y(0.015));
  chin.bezierCurveTo(X(0.64), Y(0.03), X(0.68), Y(0.17), X(0.657), Y(0.3));
  chin.lineTo(X(0.615), Y(0.298));
  chin.bezierCurveTo(X(0.605), Y(0.235), X(0.55), Y(0.228), X(0.5), Y(0.234));
  chin.bezierCurveTo(X(0.45), Y(0.228), X(0.395), Y(0.235), X(0.385), Y(0.298));
  chin.closePath();

  function solid(path, top, bottom, v0, v1) {
    var g = ctx.createLinearGradient(0, Y(v0), 0, Y(v1)); g.addColorStop(0, grey(top, 1)); g.addColorStop(1, grey(bottom, 1));
    ctx.save(); ctx.shadowColor = grey(bottom, 0.8); ctx.shadowBlur = 5; ctx.fillStyle = g; ctx.fill(path); ctx.restore();
  }
  if (style === "stubble") {
    ctx.save(); ctx.clip(beard); ctx.fillStyle = grey(60, 0.34); ctx.fillRect(0, 0, S, S); ctx.restore();
    hairs(beard, 44000, 3.5, 1.7, down, 30, 85, 0.55);
    ctx.save(); ctx.clip(stache); ctx.fillStyle = grey(60, 0.35); ctx.fillRect(0, 0, S, S); ctx.restore();
    hairs(stache, 44000, 3.5, 1.7, side, 30, 85, 0.6);
  } else if (style === "full" || style === "beard") {
    solid(beard, 80, 55, 0.45, -0.1);
    hairs(beard, 34000, 15, 1.7, down, 25, 165, 0.75);
    // the sideburns and cheeks are cut shorter (a fade)
    ctx.save(); ctx.globalCompositeOperation = "destination-out";
    var f = ctx.createLinearGradient(0, Y(0.62), 0, Y(0.3)); f.addColorStop(0, "rgba(0,0,0,.75)"); f.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = f; ctx.fillRect(0, 0, S, Y(0.3)); ctx.restore();
  } else if (style === "goatee") {
    solid(chin, 85, 55, 0.3, 0.02);
    hairs(chin, 60000, 14, 1.7, down, 25, 170, 0.75);
  }
  if (style !== "beard" && style !== "stubble") {
    solid(stache, 120, 55, 0.39, 0.29);
    hairs(stache, style === "stache" ? 90000 : 70000, 17, 1.6, side, 25, 205, 0.7);
  }
  var src = ctx.getImageData(0, 0, S, S).data, out = new ImageData(S, S), d = out.data;
  for (i = 0; i < S * S; i++) { if (!src[4 * i + 3]) continue; d[4 * i] = src[4 * i]; d[4 * i + 3] = src[4 * i + 3]; }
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
  "uniform float u_br;uniform float u_ct;uniform float u_sat;uniform float u_warm;uniform float u_fade;uniform float u_sm;uniform float u_skin;uniform float u_vig;uniform float u_grain;uniform float u_to;uniform float u_seed;uniform vec3 u_tint;uniform float u_fx;uniform float u_time;",
  "float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+u_seed)*43758.5453);}",
  "void main(){vec3 c=texture2D(s_src,v_t).rgb;float s=u_sm;",
  "if(u_skin>0.0){float m=texture2D(s_mask,uvt(v_u)).a*v_i;s=max(s,u_skin*m);}",
  "if(s>0.001){vec3 acc=c;float ws=1.0;for(int i=0;i<8;i++){float a=float(i)*0.785398+0.39;vec2 o=vec2(cos(a),sin(a))*u_px*u_rad;",
  " vec3 n=texture2D(s_src,v_t+o).rgb;vec3 d=n-c;float w=exp(-dot(d,d)*45.0);acc+=n*w;ws+=w;",
  " n=texture2D(s_src,v_t+o*2.2).rgb;d=n-c;w=exp(-dot(d,d)*45.0)*0.8;acc+=n*w;ws+=w;}c=mix(c,acc/ws,s);}",
  "if(u_fx>2.5){vec2 o=vec2(u_px.x*4.0,0.0);c.r=mix(c.r,texture2D(s_src,v_t+o).r,0.85);c.b=mix(c.b,texture2D(s_src,v_t-o).b,0.85);}",
  "c+=u_br;c=(c-0.5)*u_ct+0.5;float l=dot(c,vec3(0.299,0.587,0.114));c=mix(vec3(l),c,u_sat);c.r+=u_warm;c.b-=u_warm;c*=u_tint;",
  "if(u_to>0.0){c+=mix(vec3(-0.02,0.03,0.06),vec3(0.07,0.02,-0.06),smoothstep(0.15,0.85,l))*u_to;}",
  "c=c*(1.0-u_fade)+u_fade*0.6;",
  "if(u_fx>0.0){vec2 g=gl_FragCoord.xy/u_res;",
  " if(u_fx<1.5){vec3 duo=l<0.5?mix(vec3(0.09,0.02,0.3),vec3(0.86,0.2,0.66),clamp(l*2.0,0.0,1.0)):mix(vec3(0.86,0.2,0.66),vec3(0.55,0.97,1.0),clamp(l*2.0-1.0,0.0,1.0));c=mix(c,duo,0.5);",
  "  float p=0.34+0.08*sin(u_time*2.2);c+=vec3(0.95,0.1,0.7)*pow(1.0-g.x,4.0)*p+vec3(0.05,0.75,1.0)*pow(g.x,4.0)*p;}",
  " else if(u_fx<2.5){c*=mix(vec3(1.03,0.96,0.9),vec3(1.05,0.9,1.02),g.y);",
  "  vec2 d=(g-vec2(0.86+0.07*sin(u_time*0.5),0.84+0.04*cos(u_time*0.7)))*vec2(u_res.x/u_res.y,1.0);float k=exp(-dot(d,d)*9.0);",
  "  d=(g-vec2(0.08,0.3+0.06*sin(u_time*0.4)))*vec2(u_res.x/u_res.y,1.0);float k2=exp(-dot(d,d)*14.0);",
  "  c=1.0-(1.0-c)*(1.0-vec3(1.0,0.62,0.22)*k*0.75)*(1.0-vec3(1.0,0.3,0.45)*k2*0.45);}",
  " else{c*=0.93+0.07*sin(gl_FragCoord.y*1.9);float b=fract(g.y+u_time*0.13);c+=0.07*smoothstep(0.0,0.05,b)*(1.0-smoothstep(0.05,0.12,b));}}",
  "if(u_vig>0.0){vec2 q=gl_FragCoord.xy/u_res-0.5;c*=1.0-u_vig*dot(q,q)*1.8;}",
  "if(u_grain>0.0){c+=(hash(gl_FragCoord.xy)-0.5)*u_grain;}",
  "gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}"
].join("\n");
var FS_OV = HEAD + [
  "uniform sampler2D s_ov;uniform sampler2D s_src;uniform vec3 u_col;uniform float u_mode;uniform float u_op;",
  "void main(){vec4 o=texture2D(s_ov,uvt(v_u));vec3 s=texture2D(s_src,v_t).rgb;float l=dot(s,vec3(0.299,0.587,0.114));vec3 c;",
  "float a=o.a;",
  "if(u_mode<0.5){c=u_col*(0.3+1.9*o.r)*(0.75+0.5*l)+vec3(0.12*o.r*o.r);a*=0.97;}",
  "else{float lo=max(dot(o.rgb,vec3(0.299,0.587,0.114)),0.05);vec3 t=clamp(s*o.rgb/lo*0.8,0.0,1.0);c=mix(s,t,0.72);}",
  "gl_FragColor=vec4(clamp(c,0.0,1.0),a*u_op*v_i);}"
].join("\n");

// ---------------- live stickers: TinVin's own drawings (nothing downloads) ----------------
var VS_SP = "attribute vec2 a_p;uniform vec2 u_res;uniform vec2 u_c;uniform vec2 u_h;uniform float u_r;varying vec2 v_t;varying vec2 v_u;varying float v_i;" +
  "void main(){v_t=a_p*0.5+0.5;v_u=v_t;v_i=1.0;float c=cos(u_r),s=sin(u_r);vec2 q=a_p*u_h;q=u_c+vec2(q.x*c-q.y*s,q.x*s+q.y*c);gl_Position=vec4(q.x/u_res.x*2.0-1.0,1.0-q.y/u_res.y*2.0,0.0,1.0);}";
var FS_SP = HEAD + "uniform sampler2D s_sp;uniform float u_a;void main(){gl_FragColor=texture2D(s_sp,v_t)*u_a;}";

function lin(c, x0, y0, x1, y1, stops) { var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); }); return g; }
function rad(c, x, y, r, stops) { var g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
function dot(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function oval(c, x, y, rx, ry, rot, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); }
function shadow(c, col, blur, y) { c.shadowColor = col; c.shadowBlur = blur; c.shadowOffsetY = y || 0; }
function heartPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.45, y - s * 0.05, x - s * 0.85, y - s * 1.15, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.85, y - s * 1.15, x + s * 1.45, y - s * 0.05, x, y + s * 0.9); c.closePath(); }
function leaf(c, x, y, len, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = lin(c, 0, 0, len, 0, ["#2f6b35", "#77b857"]);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0); c.fill();
  c.strokeStyle = "rgba(220,245,190,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.85, 0); c.stroke(); c.restore();
}
function bloom(c, x, y, r, light, deep, n, a) {
  c.save(); c.translate(x, y); c.rotate(a); shadow(c, "rgba(40,10,20,.35)", 10, 4);
  for (var ring = 0; ring < 2; ring++) {
    var rr = ring ? r * 0.66 : r;
    for (var i = 0; i < n; i++) {
      c.save(); c.rotate((i + ring * 0.5) / n * 6.283);
      oval(c, rr * 0.55, 0, rr * 0.5, rr * 0.36, 0, lin(c, 0, 0, rr, 0, ring ? [light, "#fff"] : [deep, light]));
      c.restore(); c.shadowColor = "transparent";
    }
  }
  dot(c, 0, 0, r * 0.24, rad(c, -r * 0.06, -r * 0.06, r * 0.3, [[0, "#fff3a8"], [1, "#e79a14"]]));
  for (var k = 0; k < 9; k++) dot(c, Math.cos(k * 0.7) * r * 0.17, Math.sin(k * 0.7) * r * 0.17, r * 0.035, "#8a4b08");
  c.restore();
}
function butterfly(c, w, h, c1, c2) {
  var x = w / 2, y = h / 2;
  [1, -1].forEach(function (d) {
    c.save(); c.translate(x, y); c.scale(d, 1); shadow(c, c2, 14);
    c.fillStyle = rad(c, 0, 0, 120, [[0, c1], [0.7, c2], [1, "#1b0f33"]]);
    c.beginPath(); c.moveTo(4, -6); c.bezierCurveTo(40, -100, 130, -96, 112, -40); c.bezierCurveTo(100, -4, 45, 4, 4, 2); c.fill();
    c.beginPath(); c.moveTo(4, 4); c.bezierCurveTo(60, 6, 104, 30, 80, 66); c.bezierCurveTo(56, 98, 16, 66, 4, 8); c.fill();
    c.shadowColor = "transparent";
    [[96, -52, 7], [104, -33, 5], [78, -68, 5], [74, 56, 6], [52, 72, 4]].forEach(function (q) { dot(c, q[0], q[1], q[2], "rgba(255,255,255,.9)"); });
    c.strokeStyle = "rgba(20,10,35,.45)"; c.lineWidth = 2.5;
    [[96, -68], [104, -24], [70, 40]].forEach(function (q) { c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(q[0] * 0.5, q[1] * 0.3, q[0] * 0.8, q[1] * 0.8); c.stroke(); });
    c.strokeStyle = "#1b0f33"; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -30); c.quadraticCurveTo(10, -70, 30, -84); c.stroke(); dot(c, 31, -85, 5, "#1b0f33");
    c.restore();
  });
  oval(c, x, y + 4, 7, 40, 0, "#1b0f33");
}
var GOLD = ["#fff6c4", "#f0c44c", "#a66f0c", "#f7d977", "#b98416"];
var ART = {
  flowers: [640, 250, function (c) {
    function arc(t) { return [40 + 560 * t, 205 - Math.sin(Math.PI * t) * 110]; }
    c.strokeStyle = "#35602b"; c.lineWidth = 9; c.beginPath();
    for (var i = 0; i <= 24; i++) { var p = arc(i / 24); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.stroke();
    for (i = 0; i < 22; i++) { var q = arc((i + 0.5) / 22); leaf(c, q[0], q[1], 46 + (i % 3) * 9, (i % 2 ? -2.3 : -0.8) + (i / 22 - 0.5) * 1.4 + (i % 4 === 3 ? 3 : 0)); }
    var F = [["#ffd7e4", "#d9396e", 6], ["#fff", "#e8d9f5", 8], ["#e6d2ff", "#7d4cc9", 5], ["#ffd9b8", "#e8682c", 7]];
    [[0.05, 26, 0], [0.16, 38, 2], [0.29, 46, 1], [0.5, 64, 0], [0.71, 46, 3], [0.84, 38, 2], [0.95, 26, 1]].forEach(function (b, k) {
      var p = arc(b[0]), f = F[b[2]]; bloom(c, p[0], p[1] - 4, b[1], f[0], f[1], f[2], k);
    });
    [0.39, 0.61].forEach(function (t, k) { var p = arc(t); bloom(c, p[0], p[1] - 6, 30, "#fff", "#ffc3d6", 5, k * 2); });
  }],
  crown: [512, 340, function (c) {
    shadow(c, "rgba(60,35,0,.5)", 16, 6);
    c.fillStyle = lin(c, 40, 40, 470, 320, GOLD);
    c.beginPath(); c.moveTo(70, 270); c.lineTo(36, 92); c.lineTo(150, 176); c.lineTo(188, 66); c.lineTo(222, 160); c.lineTo(256, 36); c.lineTo(290, 160); c.lineTo(324, 66); c.lineTo(362, 176); c.lineTo(476, 92); c.lineTo(442, 270); c.quadraticCurveTo(256, 310, 70, 270); c.fill();
    c.shadowColor = "transparent"; c.strokeStyle = "#8a5a06"; c.lineWidth = 5; c.lineJoin = "round"; c.stroke();
    c.fillStyle = lin(c, 0, 240, 0, 320, ["#ffeaa0", "#b47c10", "#f3d065"]);
    c.beginPath(); c.moveTo(66, 250); c.quadraticCurveTo(256, 290, 446, 250); c.lineTo(438, 296); c.quadraticCurveTo(256, 340, 74, 296); c.closePath(); c.fill(); c.stroke();
    function gem(x, y, rx, ry, col) { oval(c, x, y, rx + 6, ry + 6, 0, "#8a5a06"); oval(c, x, y, rx, ry, 0, rad(c, x - rx * 0.35, y - ry * 0.4, rx * 1.6, [[0, "#fff"], [0.25, col], [1, "#21060f"]])); }
    gem(256, 226, 28, 36, "#e0224f"); gem(152, 238, 18, 22, "#1e63e0"); gem(360, 238, 18, 22, "#1e63e0"); gem(92, 228, 12, 14, "#12a86b"); gem(420, 228, 12, 14, "#12a86b");
    [[36, 92], [188, 66], [256, 36], [324, 66], [476, 92]].forEach(function (p) { dot(c, p[0], p[1], 17, rad(c, p[0] - 6, p[1] - 6, 24, [[0, "#fff"], [0.4, "#ffeeb0"], [1, "#a66f0c"]])); });
    for (var i = 0; i < 15; i++) { var t = i / 14, x = 90 + 332 * t; dot(c, x, 288 + Math.sin(Math.PI * t) * 19 - 4, 6, "#fffbe8"); }
  }],
  catear: [256, 260, function (c) {
    shadow(c, "rgba(0,0,0,.35)", 12, 4);
    c.fillStyle = lin(c, 40, 30, 220, 250, ["#4a3a36", "#1c1412"]);
    c.beginPath(); c.moveTo(24, 248); c.quadraticCurveTo(20, 90, 62, 14); c.quadraticCurveTo(180, 70, 236, 214); c.quadraticCurveTo(130, 190, 24, 248); c.fill();
    c.shadowColor = "transparent"; c.fillStyle = lin(c, 70, 50, 150, 210, ["#ff9fbd", "#ffd6e0"]);
    c.beginPath(); c.moveTo(58, 198); c.quadraticCurveTo(52, 100, 74, 52); c.quadraticCurveTo(150, 100, 184, 178); c.quadraticCurveTo(116, 168, 58, 198); c.fill();
    c.strokeStyle = "rgba(255,240,235,.75)"; c.lineWidth = 2; c.lineCap = "round";
    for (var i = 0; i < 14; i++) { var x = 62 + i * 8, y = 196 - Math.sin(i / 13 * 3.14) * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 2, y - 26, x + (i - 6) * 2, y - 38 - (i % 3) * 8); c.stroke(); }
  }],
  catnose: [128, 96, function (c) {
    shadow(c, "rgba(0,0,0,.3)", 6, 3); c.fillStyle = lin(c, 0, 14, 0, 80, ["#ff9ab6", "#d94a74"]);
    c.beginPath(); c.moveTo(22, 24); c.quadraticCurveTo(64, 6, 106, 24); c.quadraticCurveTo(96, 56, 64, 78); c.quadraticCurveTo(32, 56, 22, 24); c.fill();
    c.shadowColor = "transparent"; oval(c, 46, 30, 15, 7, -0.3, "rgba(255,255,255,.65)");
  }],
  whiskers: [640, 200, function (c) {
    c.lineCap = "round"; shadow(c, "rgba(0,0,0,.55)", 5, 2);
    [1, -1].forEach(function (d) {
      [[-0.2, 20], [0.03, 98], [0.24, 172]].forEach(function (w) {
        c.strokeStyle = lin(c, 320 + d * 80, 0, 320 + d * 300, 0, ["#fff", "rgba(255,255,255,.35)"]); c.lineWidth = 4.5;
        c.beginPath(); c.moveTo(320 + d * 86, 100 + w[0] * 90); c.quadraticCurveTo(320 + d * 190, w[1] * 0.6 + 36, 320 + d * 304, w[1]); c.stroke();
      });
    });
  }],
  dogear: [256, 340, function (c) {
    shadow(c, "rgba(0,0,0,.35)", 14, 6); c.fillStyle = lin(c, 200, 20, 50, 320, ["#c98a4f", "#8a5229", "#5d3418"]);
    c.beginPath(); c.moveTo(224, 36); c.bezierCurveTo(140, -6, 36, 70, 22, 190); c.bezierCurveTo(10, 300, 66, 344, 116, 318); c.bezierCurveTo(176, 286, 168, 200, 204, 130); c.quadraticCurveTo(232, 80, 224, 36); c.fill();
    c.shadowColor = "transparent"; c.fillStyle = lin(c, 150, 70, 60, 290, ["rgba(255,205,170,.6)", "rgba(190,110,80,.35)"]);
    c.beginPath(); c.moveTo(176, 66); c.bezierCurveTo(100, 70, 54, 150, 56, 220); c.bezierCurveTo(60, 290, 108, 296, 126, 250); c.bezierCurveTo(146, 190, 142, 130, 176, 66); c.fill();
  }],
  dognose: [256, 190, function (c) {
    shadow(c, "rgba(0,0,0,.4)", 12, 5); c.fillStyle = rad(c, 100, 55, 150, [[0, "#6d5c58"], [0.5, "#251b1a"], [1, "#0c0807"]]);
    c.beginPath(); c.moveTo(36, 62); c.bezierCurveTo(46, 8, 210, 8, 220, 62); c.bezierCurveTo(226, 110, 160, 168, 128, 168); c.bezierCurveTo(96, 168, 30, 110, 36, 62); c.fill();
    c.shadowColor = "transparent"; oval(c, 100, 46, 38, 15, -0.2, "rgba(255,255,255,.5)"); oval(c, 82, 98, 17, 12, 0.5, "#050303"); oval(c, 174, 98, 17, 12, -0.5, "#050303");
  }],
  tongue: [192, 250, function (c) {
    shadow(c, "rgba(0,0,0,.3)", 8, 5); c.fillStyle = lin(c, 0, 0, 0, 240, ["#a8243f", "#ff6f8d", "#ff93a8"]);
    c.beginPath(); c.moveTo(30, 14); c.lineTo(162, 14); c.bezierCurveTo(186, 150, 168, 236, 96, 236); c.bezierCurveTo(24, 236, 6, 150, 30, 14); c.fill();
    c.shadowColor = "transparent"; c.strokeStyle = "rgba(150,20,50,.45)"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(96, 40); c.quadraticCurveTo(92, 130, 96, 184); c.stroke();
    oval(c, 62, 170, 16, 34, 0.15, "rgba(255,255,255,.28)");
  }],
  bunnyear: [192, 500, function (c) {
    shadow(c, "rgba(0,0,0,.3)", 14, 4); oval(c, 96, 250, 72, 236, 0, lin(c, 24, 0, 170, 0, ["#e4dbe2", "#fff", "#d9ced9"]));
    c.shadowColor = "transparent"; oval(c, 96, 272, 38, 184, 0, lin(c, 0, 90, 0, 460, ["#ffb3ca", "#ff8fb1", "#ffd9e4"]));
    oval(c, 84, 220, 10, 110, 0, "rgba(255,255,255,.3)");
  }],
  blush: [128, 96, function (c) { c.save(); c.translate(64, 48); c.scale(1, 0.7); dot(c, 0, 0, 62, rad(c, 0, 0, 62, [[0, "rgba(255,95,130,.42)"], [0.55, "rgba(255,95,130,.22)"], [1, "rgba(255,95,130,0)"]])); c.restore(); }],
  shades: [640, 250, function (c) {
    function lens(d) {
      c.save(); c.translate(320, 0); c.scale(d, 1);
      var rim = new Path2D(); rim.moveTo(34, 66); rim.quadraticCurveTo(140, 24, 262, 54); rim.bezierCurveTo(292, 128, 230, 226, 148, 222); rim.bezierCurveTo(72, 218, 24, 134, 34, 66); rim.closePath();
      shadow(c, "rgba(0,0,0,.45)", 14, 7); c.fillStyle = lin(c, 0, 40, 0, 220, ["rgba(10,12,28,.96)", "rgba(36,40,78,.9)", "rgba(190,120,70,.72)"]); c.fill(rim);
      c.shadowColor = "transparent"; c.save(); c.clip(rim);
      c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(70, 20); c.lineTo(128, 20); c.lineTo(52, 220); c.lineTo(14, 220); c.fill();
      c.fillStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.moveTo(148, 20); c.lineTo(166, 20); c.lineTo(90, 230); c.lineTo(72, 230); c.fill(); c.restore();
      c.strokeStyle = lin(c, 30, 30, 270, 220, GOLD); c.lineWidth = 10; c.stroke(rim);
      c.beginPath(); c.moveTo(258, 62); c.lineTo(316, 54); c.lineWidth = 15; c.lineCap = "round"; c.stroke(); c.restore();
    }
    lens(1); lens(-1);
    c.strokeStyle = lin(c, 260, 40, 380, 110, GOLD); c.lineWidth = 9; c.lineCap = "round";
    c.beginPath(); c.moveTo(282, 58); c.quadraticCurveTo(320, 44, 358, 58); c.stroke(); c.beginPath(); c.moveTo(285, 92); c.quadraticCurveTo(320, 66, 355, 92); c.stroke();
  }],
  heartglass: [640, 270, function (c) {
    [180, 460].forEach(function (x) {
      heartPath(c, x, 134, 118); shadow(c, "rgba(90,0,50,.45)", 14, 7);
      c.fillStyle = lin(c, 0, 40, 0, 240, ["rgba(255,60,140,.82)", "rgba(255,130,190,.55)", "rgba(255,200,140,.42)"]); c.fill();
      c.shadowColor = "transparent"; c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.moveTo(x - 60, 20); c.lineTo(x - 14, 20); c.lineTo(x - 92, 250); c.lineTo(x - 130, 250); c.fill(); c.restore();
      heartPath(c, x, 134, 118); c.strokeStyle = lin(c, x - 110, 40, x + 110, 230, ["#ff7ab8", "#e3126b", "#ffa4d0", "#c20d5c"]); c.lineWidth = 17; c.lineJoin = "round"; c.stroke();
    });
    c.strokeStyle = "#e3126b"; c.lineWidth = 14; c.lineCap = "round";
    c.beginPath(); c.moveTo(284, 92); c.quadraticCurveTo(320, 68, 356, 92); c.stroke();
    c.beginPath(); c.moveTo(72, 92); c.lineTo(12, 78); c.moveTo(568, 92); c.lineTo(628, 78); c.stroke();
  }],
  fly1: [256, 210, function (c, w, h) { butterfly(c, w, h, "#b9f3ff", "#2a7bff"); }],
  fly2: [256, 210, function (c, w, h) { butterfly(c, w, h, "#ffe9a0", "#ff5a7a"); }],
  heart: [160, 160, function (c) {
    heartPath(c, 80, 82, 52); shadow(c, "#ff4f8b", 22); c.fillStyle = lin(c, 30, 30, 130, 140, ["#ff9dbd", "#ff2d6f", "#c4064a"]); c.fill();
    c.shadowColor = "transparent"; oval(c, 54, 62, 15, 9, -0.7, "rgba(255,255,255,.75)");
  }],
  halo: [512, 220, function (c) {
    [[46, "rgba(255,205,90,.25)", 30], [28, "#ffd45e", 34], [12, "#fff6cf", 14]].forEach(function (s) {
      shadow(c, "#ffc93c", s[2]); c.strokeStyle = s[1]; c.lineWidth = s[0]; c.beginPath(); c.ellipse(256, 110, 200, 62, 0, 0, 7); c.stroke();
    });
  }],
  star: [128, 128, function (c) {
    dot(c, 64, 64, 34, rad(c, 64, 64, 34, [[0, "rgba(255,250,225,.95)"], [0.35, "rgba(255,225,150,.45)"], [1, "rgba(255,210,120,0)"]]));
    c.fillStyle = "#fffdf2"; c.beginPath(); c.moveTo(64, 2); c.quadraticCurveTo(68, 60, 126, 64); c.quadraticCurveTo(68, 68, 64, 126); c.quadraticCurveTo(60, 68, 2, 64); c.quadraticCurveTo(60, 60, 64, 2); c.fill();
  }],
  orb: [128, 128, function (c) { dot(c, 64, 64, 62, rad(c, 64, 64, 62, [[0, "rgba(255,170,215,.55)"], [0.75, "rgba(255,150,220,.5)"], [0.88, "rgba(255,215,240,.75)"], [1, "rgba(255,180,230,0)"]])); }],
  orbw: [128, 128, function (c) { dot(c, 64, 64, 62, rad(c, 64, 64, 62, [[0, "rgba(255,240,210,.55)"], [0.75, "rgba(255,230,180,.45)"], [0.88, "rgba(255,250,230,.7)"], [1, "rgba(255,235,190,0)"]])); }]
};
var ARTC = {};
function art(name) {
  if (ARTC[name]) return ARTC[name];
  var a = ART[name], cv = document.createElement("canvas"); cv.width = a[0]; cv.height = a[1];
  a[2](cv.getContext("2d"), a[0], a[1]);
  return (ARTC[name] = cv);
}
// the small picture on a filter's button: [drawing, centre x, centre y, width, turn, mirrored] on a 100 x 100 square
var THUMB = {
  flowers: [["flowers", 50, 52, 100]], crown: [["crown", 50, 50, 88]],
  cat: [["catear", 24, 30, 40, -0.2], ["catear", 76, 30, 40, 0.2, 1], ["whiskers", 50, 70, 100], ["catnose", 50, 64, 24]],
  puppy: [["dogear", 22, 44, 40, 0.2], ["dogear", 78, 44, 40, -0.2, 1], ["tongue", 50, 82, 22], ["dognose", 50, 60, 42]],
  bunny: [["bunnyear", 34, 50, 34, -0.16], ["bunnyear", 66, 50, 34, 0.16]],
  shades: [["shades", 50, 50, 96]], heartglass: [["heartglass", 50, 50, 96]],
  butterfly: [["fly1", 36, 36, 62, -0.3], ["fly2", 66, 68, 54, 0.3]],
  love: [["heart", 38, 58, 64, -0.2], ["heart", 72, 30, 40, 0.25]],
  angel: [["halo", 50, 36, 92], ["star", 50, 68, 42]]
};
var THC = {};
function thumb(id) {
  if (THC[id]) return THC[id];
  var cv = document.createElement("canvas"); cv.width = cv.height = 100;
  var c = cv.getContext("2d");
  (THUMB[id] || []).forEach(function (t) {
    var a = art(t[0]), w = t[3], h = w * a.height / a.width;
    c.save(); c.translate(t[1], t[2]); c.rotate(t[4] || 0); if (t[5]) c.scale(-1, 1); c.drawImage(a, -w / 2, -h / 2, w, h); c.restore();
  });
  return (THC[id] = cv.toDataURL());
}

function Engine(opts) {
  opts = opts || {};
  css();
  var cv = document.createElement("canvas"); cv.width = 720; cv.height = 1280;
  var gl = cv.getContext("webgl", { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false, alpha: false });
  if (!gl) throw new Error("WebGL");
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  function prog(fs, names, vs) {
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs || VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "a_p"); gl.bindAttribLocation(p, 1, "a_t"); gl.bindAttribLocation(p, 2, "a_u"); gl.bindAttribLocation(p, 3, "a_i");
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
    var u = {}; names.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { p: p, u: u };
  }
  var PM = prog(FS_MAIN, ["s_src", "s_mask", "u_px", "u_res", "u_rad", "u_br", "u_ct", "u_sat", "u_warm", "u_fade", "u_sm", "u_skin", "u_vig", "u_grain", "u_to", "u_seed", "u_tint", "u_fx", "u_time"]);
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
    dets: 0, detMs: 0, stillT: 100, zoom: 1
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
    gl.uniform1f(u.u_vig, L.vig || 0); gl.uniform1f(u.u_grain, L.grain || 0); gl.uniform1f(u.u_to, L.to || 0); gl.uniform1f(u.u_seed, E.still ? 3 : (performance.now() % 1000) / 7);
    gl.uniform1f(u.u_fx, L.fx || 0); gl.uniform1f(u.u_time, clock());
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
  // ---- live stickers: each picture is made once, then moved every frame ----
  var PS = prog(FS_SP, ["s_sp", "u_res", "u_c", "u_h", "u_r", "u_a"], VS_SP);
  var bSp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bSp); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var SP = {};
  // a still photo keeps one moment, so the saved photo is the one that was on the screen
  function clock() { return E.still ? E.stillT : (performance.now() % 3600000) / 1000; }
  function spTex(name) {
    if (SP[name]) return SP[name];
    var a = art(name), t = tex();
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0);
    return (SP[name] = { t: t, k: a.height / a.width });
  }
  // x, y, w in picture pixels; o: rot, alpha, sx (squeeze), glow (adds light)
  function sprite(name, x, y, w, o) {
    o = o || {};
    var s = spTex(name), u = PS.u, al = o.alpha == null ? 1 : o.alpha;
    if (al <= 0.01) return;
    gl.useProgram(PS.p);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.s_sp, 3); gl.uniform2f(u.u_res, W, H); gl.uniform2f(u.u_c, x, y);
    gl.uniform2f(u.u_h, w / 2 * (o.sx == null ? 1 : o.sx), w / 2 * s.k); gl.uniform1f(u.u_r, o.rot || 0); gl.uniform1f(u.u_a, al);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, o.glow ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, bSp); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    [1, 2, 3].forEach(function (l) { gl.disableVertexAttribArray(l); });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }
  function hsh(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  // effects spread over the whole picture
  function airFx(id, t) {
    var m = Math.min(W, H), i, ph;
    if (id === "sparkle") for (i = 0; i < 34; i++) {
      var c = t * (0.45 + 0.5 * hsh(i)) + hsh(i + 50), n = Math.floor(c); ph = c - n;
      var tw = Math.sin(Math.PI * ph);
      sprite("star", hsh(i * 7 + n) * W, hsh(i * 13 + n * 3) * H, m * (0.03 + 0.09 * hsh(i + 9)) * (0.4 + 0.6 * tw), { alpha: tw, glow: true, rot: (hsh(i + 3) - 0.5) * 0.6 });
    }
    if (id === "dreamy") for (i = 0; i < 22; i++) {
      ph = (t * (0.025 + 0.035 * hsh(i)) + hsh(i + 20)) % 1;
      var q = hsh(i + 40), x = ((q < 0.5 ? q * 0.6 : 0.4 + q * 0.6) + 0.04 * Math.sin(t * 0.5 + i)) * W, y = (1.1 - 1.2 * ph) * H;
      sprite(i % 2 ? "orb" : "orbw", x, y, m * (0.06 + 0.16 * hsh(i + 5)), { alpha: 0.3 * Math.sin(Math.PI * ph), glow: true });
    }
  }
  // stickers placed on the face: sizes and distances are in face widths
  function faceFx(id, p, t) {
    function at(i) { return [p[2 * i], p[2 * i + 1]]; }
    function mid(a, b) { var u = at(a), v = at(b); return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; }
    var l = at(234), r = at(454), fw = Math.hypot(r[0] - l[0], r[1] - l[1]) || 1;
    var rx = (r[0] - l[0]) / fw, ry = (r[1] - l[1]) / fw, ux = ry, uy = -rx, ang = Math.atan2(ry, rx);
    function put(name, base, dr, du, w, o) {
      o = o || {};
      var x = base[0] + (rx * dr + ux * du) * fw, y = base[1] + (ry * dr + uy * du) * fw;
      sprite(name, x, y, w * fw, { rot: ang + (o.rot || 0), alpha: o.alpha, sx: o.sx, glow: o.glow });
    }
    var top = at(10), nose = at(1), eyes = [(mid(33, 133)[0] + mid(263, 362)[0]) / 2, (mid(33, 133)[1] + mid(263, 362)[1]) / 2], i, ph;
    if (id === "flowers") put("flowers", top, 0, 0.1, 1.5);
    else if (id === "crown") {
      put("crown", top, 0, 0.3, 0.9);
      for (i = 0; i < 5; i++) { ph = (t * 0.7 + i * 0.2) % 1; put("star", top, (i - 2) * 0.2, 0.34 + 0.2 * hsh(i), 0.16, { alpha: Math.sin(Math.PI * ph), glow: true }); }
    } else if (id === "cat") {
      put("catear", top, -0.36, 0.16, 0.46, { rot: -0.22 }); put("catear", top, 0.36, 0.16, 0.46, { rot: 0.22, sx: -1 });
      put("whiskers", nose, 0, -0.06, 1.3); put("catnose", nose, 0, 0.005, 0.17);
    } else if (id === "puppy") {
      var flap = 0.04 * Math.sin(t * 3);
      put("dogear", top, -0.52, -0.02, 0.46, { rot: 0.18 + flap }); put("dogear", top, 0.52, -0.02, 0.46, { rot: -0.18 - flap, sx: -1 });
      var a = at(13), b = at(14), open = Math.hypot(a[0] - b[0], a[1] - b[1]) / fw;
      if (open > 0.06) put("tongue", b, 0, -0.14, 0.26, { alpha: Math.min(1, (open - 0.06) * 25) });
      put("dognose", nose, 0, 0.01, 0.3);
    } else if (id === "bunny") {
      var s = 0.03 * Math.sin(t * 2.4);
      put("bunnyear", top, -0.2, 0.5, 0.3, { rot: -0.14 + s }); put("bunnyear", top, 0.2, 0.5, 0.3, { rot: 0.14 - s, sx: -1 });
      put("blush", at(50), 0, 0, 0.26); put("blush", at(280), 0, 0, 0.26); put("catnose", nose, 0, 0.005, 0.13);
    } else if (id === "shades") put("shades", eyes, 0, -0.04, 1.08);
    else if (id === "heartglass") put("heartglass", eyes, 0, -0.04, 1.12);
    else if (id === "butterfly") {
      for (i = 0; i < 4; i++) {
        var q = t * (0.55 + 0.08 * i) + i * 1.6, front = 0.75 + 0.25 * Math.sin(q);
        put(i % 2 ? "fly2" : "fly1", top, Math.cos(q) * 0.82, -0.12 + 0.22 * i - 0.2 + 0.1 * Math.sin(q * 2.3), 0.4 * front,
          { rot: 0.3 * Math.cos(q), sx: 0.3 + 0.7 * Math.abs(Math.sin(t * 7 + i)), alpha: 0.55 + 0.45 * front });
      }
    } else if (id === "love") {
      for (i = 0; i < 12; i++) {
        ph = (t * (0.22 + 0.12 * hsh(i)) + hsh(i + 8)) % 1;
        put("heart", top, (hsh(i + 2) - 0.5) * 1.7 + 0.08 * Math.sin(t * 2 + i), -0.35 + 1.15 * ph, 0.1 + 0.12 * hsh(i + 4), { alpha: Math.min(1, Math.sin(Math.PI * ph) * 1.6), rot: 0.35 * Math.sin(t + i) });
      }
      put("blush", at(50), 0, 0, 0.26); put("blush", at(280), 0, 0, 0.26);
    } else if (id === "angel") {
      var bob = 0.025 * Math.sin(t * 2);
      put("halo", top, 0, 0.42 + bob, 0.95, { glow: true }); put("halo", top, 0, 0.42 + bob, 0.95);
      for (i = 0; i < 8; i++) { ph = (t * 0.5 + hsh(i)) % 1; put("star", top, (hsh(i + 1) - 0.5) * 1.9, -0.5 + 1.1 * hsh(i + 6), 0.14, { alpha: Math.sin(Math.PI * ph), glow: true }); }
    }
  }
  function draw() {
    if (!E.src || !fitSize()) return;
    // zoom: a larger viewport, so only the middle of the picture stays on the canvas
    var zm = Math.max(1, E.zoom || 1), zw = Math.round(W * zm), zh = Math.round(H * zm);
    gl.viewport(Math.round((W - zw) / 2), Math.round((H - zh) / 2), zw, zh);
    gl.activeTexture(gl.TEXTURE0);
    try { upload(tSrc, E.src); } catch (e) { return; }
    var f = E.f, face = f.face && sm && E.lost < 8;
    var p = face ? sm : null, fw = p ? Math.hypot(p[908] - p[468], p[909] - p[469]) : 0;
    // 1) the whole picture with its colours
    setMain(0, 3);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tMask); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tSrc);
    gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); attrs(); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (f.ar && !f.face) { gl.viewport(0, 0, W, H); airFx(f.id, clock()); }   // snow, sparkles: over the whole screen, not zoomed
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
    if (f.ar) faceFx(f.id, q, clock());
  }
  function loop() {
    if (!E.running) return;
    var s = E.src;
    if (s && s.readyState >= 2 && s.videoWidth) { fitSize(); detect(); draw(); }
    if (s && s.requestVideoFrameCallback && !E.raf) s.requestVideoFrameCallback(loop); else requestAnimationFrame(loop);
  }
  E.setSource = function (s, still, lmCopy) {
    E.src = s; E.still = !!still; if (still) E.stillT = 100 + Math.random() * 100;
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
      '<div class="tvfx-bot"><div class="tvfx-zoom">' + [1, 2, 3].map(function (n) { return '<button type="button" data-z="' + n + '">' + n + '\u00d7</button>'; }).join("") + '</div>' + colorsHTML(0, false) + stripHTML("none") +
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
    var ZMAX = 5, zoom = 1;
    function setZoom(z) {
      zoom = Math.round(Math.min(ZMAX, Math.max(1, z)) * 100) / 100;
      eng.zoom = zoom;
      // the lit button is the nearest step and shows the real number (1.6x)
      var at = zoom >= 3 ? 3 : zoom >= 2 ? 2 : 1;
      root.querySelectorAll("[data-z]").forEach(function (b) {
        var n = +b.dataset.z; b.classList.toggle("on", n === at);
        b.textContent = (n === at ? String(Math.floor(zoom * 10 + 0.001) / 10) : n) + "\u00d7";
      });
    }
    setZoom(1);
    // two fingers: pinch in and out (also stops Safari zooming the page itself)
    var pinch = null;
    function gap(e) { return Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) || 1; }
    root.addEventListener("touchstart", function (e) { if (e.touches.length === 2 && !still) pinch = { d: gap(e), z: zoom }; }, { passive: true });
    root.addEventListener("touchmove", function (e) {
      if (e.touches.length < 2) return;
      e.preventDefault();
      if (pinch && !still) setZoom(pinch.z * gap(e) / pinch.d);
    }, { passive: false });
    ["touchend", "touchcancel"].forEach(function (n) { root.addEventListener(n, function (e) { if (e.touches.length < 2) pinch = null; }, { passive: true }); });
    root.addEventListener("gesturestart", function (e) { e.preventDefault(); });
    view.addEventListener("wheel", function (e) { e.preventDefault(); if (!still) setZoom(zoom * Math.exp(-e.deltaY / 400)); }, { passive: false });
    function say(t) { msg.textContent = t || ""; msg.classList.toggle("hide", !t); }
    function mode(isStill) {
      root.querySelector(".tvfx-ctl").classList.toggle("hide", isStill);
      root.querySelector(".tvfx-done").classList.toggle("hide", !isStill);
      root.querySelector('[data-k="flip"]').classList.toggle("hide", isStill);
      root.querySelector(".tvfx-zoom").classList.toggle("hide", isStill);
      view.classList.toggle("fit", isStill && !mirror);
    }
    function setMirror(m) { mirror = m; eng.canvas.style.transform = m ? "scaleX(-1)" : ""; }
    eng.onFace = function (ok) { say(ok || !BY[cur].face ? "" : T("Show your face to the camera")); };
    // (a photo picked while the camera is still starting wins: the late camera is switched off)
    function startCam() {
      var g = ++gen;
      stopCam();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("no camera"));
      return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } } }).then(function (s) {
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
      if ((b = e.target.closest("[data-z]"))) { setZoom(+b.dataset.z); return; }
      if ((b = e.target.closest("[data-hc]"))) { eng.color = +b.dataset.hc; root.querySelectorAll(".tvfx-c").forEach(function (x) { x.classList.toggle("on", x === b); }); if (still) eng.render(); return; }
      b = e.target.closest("[data-k]"); if (!b) return;
      var k = b.dataset.k;
      if (k === "x") close(null);
      else if (k === "flip") { facing = facing === "user" ? "environment" : "user"; setZoom(1); startCam().catch(function () {}); }
      else if (k === "gal") inp.click();
      else if (k === "shot") {
        if (!vid.videoWidth) return;
        var z = eng.size(), c = document.createElement("canvas"); c.width = vid.videoWidth; c.height = vid.videoHeight;
        c.getContext("2d").drawImage(vid, 0, 0);
        var lm = eng.faceOk ? eng.landmarks() : null;
        // the face points move to the size the still picture is drawn at (at most 1600)
        if (lm) { var sk = Math.min(1600, Math.max(c.width, c.height)) / Math.max(z[0], z[1]); for (var li = 0; li < lm.length; li++) lm[li] *= sk; }
        stopCam(); showStill(c, facing === "user", lm);
      }
      else if (k === "re") { if (opt.file) close(null); else setZoom(1), startCam().catch(function () { inp.click(); }); }
      else if (k === "use") {
        eng.render();
        var z2 = eng.size(), out = document.createElement("canvas"); out.width = z2[0]; out.height = z2[1];
        var cx = out.getContext("2d"); if (mirror) { cx.translate(z2[0], 0); cx.scale(-1, 1); } cx.drawImage(eng.canvas, 0, 0);
        out.toBlob(function (bl) { close(bl ? new File([bl], "photo.jpg", { type: "image/jpeg" }) : null); }, "image/jpeg", 0.92);
      }
    });
    inp.onchange = function () { var f = inp.files && inp.files[0]; inp.value = ""; if (!f) return; readImage(f).then(function (c) { stopCam(); setZoom(1); showStill(c, false, null); }).catch(function () {}); };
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
