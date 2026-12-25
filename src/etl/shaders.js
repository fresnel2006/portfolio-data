// Matières de la chaîne ETL. Tout suit un axe, s : la donnée brute tourne en désordre (s < 0), traverse l'anneau (s = 0),
// repart en lignes droites (s > 0) et s'enroule autour de la base. Les couleurs peuvent dépasser 1 : la finition en fait de la lumière.

const HEAD = `#version 300 es
precision highp float;
precision highp int;
const vec3 GREEN = vec3(0.063, 0.725, 0.506), MINT = vec3(0.62, 1.0, 0.86), RED = vec3(0.97, 0.44, 0.44), PAGE = vec3(11.0 / 255.0);
`;
const HASH = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;
// Trajet d'un grain, dans le repère de la chaîne : (s, largeur, profondeur)
// uLanes : demi-hauteur des lignes, profondeur, écart entre couches. uBase : place, profondeur, rayon d'enroulement, resserrement
const FLOW = `
uniform mat4 uPV, uFlow, uSeen; uniform float uTime, uRadius, uSpeed, uSway; uniform vec2 uSpan; uniform vec3 uLanes, uMouse; uniform vec4 uBase, uQuiet[2]; uniform vec2 uRes;
vec3 route(float s, vec4 k, vec2 lane) {
    vec2 p = vec2(lane.x * uLanes.x, uLanes.y - lane.y * uLanes.z);
    if (s < 2.3) {
        float q = max(-s, 0.0), wild = smoothstep(0.3, 3.4, q);
        // Le tourbillon se resserre et accélère vers l'anneau, puis s'arrête net : l'anneau remet tout droit
        float a = k.y + 5.4 * q / (1.5 + q) + 0.26 * q + uSway * wild, r = k.z * uRadius * (0.84 + 0.13 * q);
        p = mix(r * vec2(sin(a), cos(a)), p, smoothstep(0.0, 2.3, s));
        if (wild > 0.0) p += wild * 0.24 * vec2(sin(s * 1.7 + k.w * 30.0 + uTime * 0.7), cos(s * 1.3 + k.y * 40.0 - uTime * 0.6));
    }
    p.x *= mix(1.0, uBase.w, smoothstep(uBase.x - 1.8, uBase.x, s));
    // Arrivée derrière la base, la ligne s'enroule autour
    if (s > uBase.x) { float wrap = uBase.z + lane.y * uLanes.z, turn = (s - uBase.x) / wrap; s = uBase.x + wrap * sin(turn); p.y = uBase.y - wrap * cos(turn); }
    return vec3(s, p);
}
float ends(float s) { return smoothstep(uSpan.x, uSpan.x + 2.5, s) * smoothstep(uSpan.y, uSpan.y - 2.6, s); }
// Ce qui vole passe derrière les textes de la page sans les gêner
float hush(vec4 at) {
    vec2 p = at.xy / at.w, a = smoothstep(uQuiet[0].zw + vec2(0.08, 0.16), uQuiet[0].zw, abs(p - uQuiet[0].xy)), b = smoothstep(uQuiet[1].zw + vec2(0.08, 0.16), uQuiet[1].zw, abs(p - uQuiet[1].xy));
    return 1.0 - 0.9 * max(a.x * a.y, b.x * b.y);
}
// Les données s'écartent sous la souris
vec4 dodge(vec4 at) {
    vec2 wide = vec2(uRes.x / uRes.y, 1.0), d = (at.xy / at.w - uMouse.xy) * wide;
    return vec4(at.xy + d / wide * exp(-dot(d, d) * 26.0) * uMouse.z * at.w, at.zw);
}
`;
// Le métal reflète un studio : une verrière au-dessus, la lumière rouge du côté brut, verte du côté propre
const METAL = `
uniform vec3 uWay; uniform float uWarm;
const vec3 KEY = vec3(-0.28, 0.75, 0.6);
vec3 studio(vec3 r) {
    float way = dot(r, uWay), strip = smoothstep(0.17, 0.0, abs(r.y - 0.36 - 0.2 * r.x)) * smoothstep(-0.3, 0.5, r.z);
    return vec3(0.3, 0.36, 0.34) * smoothstep(0.1, 1.0, r.y + 0.3 * r.z) + vec3(0.86, 1.0, 0.95) * strip
        + GREEN * smoothstep(0.1, 1.0, way) * 0.9 + RED * smoothstep(0.1, 1.0, -way) * 0.75 * uWarm;
}
vec3 metal(vec3 N, vec3 V, vec3 tone) {
    float edge = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
    return tone * (0.35 + 0.65 * max(dot(N, KEY), 0.0)) + studio(reflect(-V, N)) * (0.18 + 0.82 * edge) + pow(max(dot(N, normalize(V + KEY)), 0.0), 60.0) * 0.8;
}
`;

// ── Lueurs du fond : verte autour de l'anneau et de la base, un peu de rouge du côté brut
export const HAZE_V = `${HEAD}
in vec2 aP; out vec2 vP;
void main() { vP = aP; gl_Position = vec4(aP, 0.0, 1.0); }`;
export const HAZE_F = `${HEAD}${HASH}
in vec2 vP; uniform vec2 uAt, uEnd, uSize; uniform float uTall; out vec4 o;
void main() {
    vec2 q = (vP - uAt) / uSize, e = (vP - uEnd) / uSize, w = (vP - uAt + (uTall > 0.5 ? vec2(0.0, -1.5) : vec2(2.4, 0.0)) * uSize) / uSize;
    float g = exp(-dot(q, q) * 1.5) * 0.13 + exp(-dot(q * vec2(0.42, 0.8), q * vec2(0.42, 0.8)) * 1.3) * 0.055 + exp(-dot(e, e) * 1.2) * 0.07 * (1.0 - uTall);
    o = vec4(PAGE + GREEN * g + RED * exp(-dot(w, w) * 0.45) * 0.05 + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`;

// ── Une valeur : une plaque de verre. Le bout qui a passé l'anneau est déjà propre.
export const TILE_V = `${HEAD}
in vec2 aCorner; in vec2 aDir; in vec2 aRow;     // coin, direction dans l'arrondi, (retrait du biseau, avant ou arrière)
uniform mat4 uPV, uWorld, uPose; uniform vec3 uHalf, uAxis;
out vec2 vUv; out vec3 vN; out vec3 vP; out float vS; out float vFront;
const float ROUND = 0.075, BEVEL = 0.02;
void main() {
    vec3 p = vec3(aCorner * (uHalf.xy - ROUND) + aDir * (ROUND - BEVEL * aRow.x), aRow.y * (uHalf.z - BEVEL * (1.0 - aRow.x)));
    vec4 g = uPose * vec4(p, 1.0), w = uWorld * g;
    vUv = p.xy / uHalf.xy * 0.5 + 0.5; vFront = aRow.x * aRow.y;
    vN = mat3(uWorld) * mat3(uPose) * vec3(aDir * (1.0 - aRow.x), aRow.y * aRow.x + 1e-4);
    vP = w.xyz; vS = dot(g.xyz, uAxis);
    gl_Position = uPV * w;
}`;
export const TILE_F = `${HEAD}${HASH}${METAL}
in vec2 vUv; in vec3 vN; in vec3 vP; in float vS; in float vFront;
uniform sampler2D uMap; uniform vec4 uRaw, uClean; uniform vec3 uRing, uHalf; uniform float uPower, uShine, uTime, uSeed, uLock;
out vec4 o;
const float ROUND = 0.075;
float ink(vec4 area, vec2 uv) { return texture(uMap, mix(area.xy, area.zw, uv), -0.6).r; }
// La frontière avance par petites cases, comme des cellules corrigées une à une
const float CELLS = 44.0;
float front(vec2 cell) { return vS + (hash(cell) - 0.5) * 0.24; }
// Une valeur sale est abîmée : des morceaux manquent sur ses bords
float whole(vec2 uv) {
    vec2 size = floor(uHalf.xy * CELLS), cell = clamp(floor(uv * size), vec2(0.0), size - 1.0), rim = min(cell, size - 1.0 - cell);
    vec2 mid = (cell + 0.5) / size;
    float bite = hash(floor(cell / 4.0) + uSeed), lost = step(min(rim.x, rim.y) + 0.5, 5.0 * smoothstep(0.45, 1.0, bite) * (0.35 + hash(cell + uSeed)));
    lost *= step(textureLod(uMap, mix(uRaw.xy, uRaw.zw, vec2(mid.x, 1.0 - mid.y)), 3.6).r, 0.03);     // jamais dans le texte
    return 1.0 - lost * step(front(cell), 0.0);
}
void main() {
    vec2 dx = dFdx(vUv) * 0.375, dy = dFdy(vUv) * 0.375;
    float solid = (whole(vUv + dx + dy * 0.33) + whole(vUv - dx - dy * 0.33) + whole(vUv - dx * 0.33 + dy) + whole(vUv + dx * 0.33 - dy)) * 0.25;
    if (solid < 0.01) discard;
    vec2 cell = floor(vUv * floor(uHalf.xy * CELLS));
    float s = front(cell), done = smoothstep(-0.012, 0.012, s), face = step(0.5, vFront);
    vec3 N = normalize(vN), V = normalize(-vP), R = uRing - vP;
    float d = max(dot(N, KEY), 0.0), rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
    float ring = max(dot(N, normalize(R)), 0.0) / (1.0 + dot(R, R) * 0.9);
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y), p = (vUv * 2.0 - 1.0) * uHalf.xy, q = abs(p) - uHalf.xy + ROUND;
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - ROUND, line = smoothstep(0.011, 0.003, abs(sd + 0.034)), glow = exp(sd * 15.0);

    // Avant : matière terne, texte qui saute et se dédouble
    float beat = floor(uTime * 9.0), slice = floor(vUv.y * 12.0);
    float jolt = step(0.82, hash(vec2(slice + uSeed, beat))) * step(0.72, hash(vec2(beat * 0.37, uSeed))) * (hash(vec2(beat, slice)) - 0.5) * 0.13;
    float split = 0.0035 + abs(jolt) * 0.2, raw = ink(uRaw, uv + vec2(jolt, 0.0));
    vec3 dirty = vec3(0.13, 0.066, 0.072) * (0.72 + 0.56 * hash(floor(cell / 2.0))) * (0.6 + 0.8 * d) + RED * (rim * 0.4 + glow * 0.16);
    vec3 fringe = vec3(ink(uRaw, uv + vec2(jolt + split, 0.0)), 0.0, ink(uRaw, uv + vec2(jolt - split, 0.0)));
    dirty += face * (vec3(1.0, 0.2, 0.25) * fringe.r + vec3(0.1, 0.5, 0.6) * fringe.b) * 0.5;
    dirty = mix(dirty, vec3(1.1, 0.8, 0.78), raw * face);

    // Après : un verre net, filet de lumière au bord, texte blanc
    float clean = ink(uClean, uv), sweep = exp(-pow((vUv.x + vUv.y * 0.18 - uShine) * 5.5, 2.0));
    vec3 tidy = mix(vec3(0.006, 0.095, 0.07), vec3(0.018, 0.27, 0.19), vUv.y) * (0.6 + 0.6 * d) + studio(reflect(-V, N)) * (0.07 + 0.6 * rim);
    tidy += GREEN * (glow * 0.34 + line * face * 0.4) + MINT * (sweep * 0.26 + uLock * (0.07 + glow * 0.45));
    tidy = mix(tidy, vec3(1.12), clean * face);

    vec3 c = mix(dirty, tidy, done) + GREEN * ring * 0.9 * (1.0 - done * 0.6) + mix(GREEN, MINT, 0.6) * exp(-abs(s) * 17.0) * 2.6;
    o = vec4(c, 1.0) * uPower * solid;
}`;

// ── Les éclats d'une valeur abîmée : ils flottent autour d'elle et la complètent quand elle passe l'anneau
export const SHARD_V = `${HEAD}
in vec3 aP; in vec3 aN; in vec4 aSeed;
uniform mat4 uPV, uWorld, uPose; uniform vec3 uHalf; uniform float uTime, uLoose, uPower;
out vec3 vN; out vec3 vP;
void main() {
    float a = aSeed.x * 6.2831853, side = sign(aSeed.y - 0.5), along = aSeed.z * 2.0 - 1.0, turn = uTime * (0.3 + aSeed.w) * side + a, c = cos(turn), t = sin(turn);
    vec2 rim = aSeed.w < 0.3 ? vec2(side * uHalf.x, along * uHalf.y) : vec2(along * uHalf.x, side * uHalf.y);
    vec3 off = vec3(aSeed.w < 0.3 ? side : 0.3 * cos(a), aSeed.w < 0.3 ? 0.3 * sin(a) : side, 0.9 * sin(a * 3.0)) * (0.05 + 0.24 * fract(aSeed.x * 7.7)) * uLoose;
    mat3 spin = mat3(c, t, 0.0, -t * 0.6, c * 0.6, 0.8, t * 0.8, -c * 0.8, 0.6);
    vec4 w = uWorld * uPose * vec4(vec3(rim, 0.0) + off + spin * aP * (0.012 + 0.024 * fract(aSeed.z * 5.3)) * min(uLoose * 2.0, 1.0) * uPower, 1.0);
    vP = w.xyz; vN = mat3(uWorld) * spin * aN; gl_Position = uPV * w;
}`;
export const SHARD_F = `${HEAD}${METAL}
in vec3 vN; in vec3 vP; out vec4 o;
void main() {
    vec3 N = normalize(vN), V = normalize(-vP);
    o = vec4(vec3(0.24, 0.1, 0.105) * (0.35 + 0.9 * max(dot(N, KEY), 0.0)) + RED * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.5) * 0.4, 1.0);
}`;

// ── L'anneau : métal sombre, une ligne de lumière qui tourne à l'intérieur
export const HOOP_V = `${HEAD}
in vec3 aP; in vec3 aN; in vec2 aUv;
uniform mat4 uPV, uM; out vec3 vN; out vec3 vP; out vec2 vUv;
void main() { vec4 w = uM * vec4(aP, 1.0); vP = w.xyz; vN = mat3(uM) * aN; vUv = aUv; gl_Position = uPV * w; }`;
export const HOOP_F = `${HEAD}${METAL}
in vec3 vN; in vec3 vP; in vec2 vUv;
uniform float uTime, uPulse, uGlow; out vec4 o;
void main() {
    vec3 N = normalize(vN), V = normalize(-vP);
    float inner = smoothstep(0.17, 0.05, abs(vUv.y - 0.5)), run = 0.5 + 0.5 * sin(vUv.x * 6.2832 * 3.0 - uTime * 2.6);
    vec3 lit = mix(GREEN, MINT, 0.2 + 0.6 * run) * (0.9 + 0.7 * run + uPulse * 1.8);
    // Un arc fin est tout entier de la lumière, plus vive en tête
    vec3 arc = mix(GREEN, MINT, vUv.x) * (0.12 + 1.5 * pow(vUv.x, 3.0) + uPulse * 0.8);
    o = vec4(mix(mix(metal(N, V, vec3(0.05, 0.06, 0.058)), lit, inner), arc, uGlow), 1.0);
}`;

// ── Les mâchoires autour de l'anneau : elles respirent, s'écartent au passage d'une valeur, une lumière court de l'une à l'autre
export const BLOCK_V = `${HEAD}
in vec3 aP; in vec3 aN;
uniform mat4 uPV, uM; uniform float uCount, uTime, uPulse, uOpen;
out vec3 vN; out vec3 vP; out vec3 vQ; flat out float vLit;
void main() {
    float i = float(gl_InstanceID), k = i / uCount, tall = mod(i, 4.0) < 0.5 ? 1.0 : 0.5, high = abs(fract(k + 0.5) - 0.5) * 2.0;
    float a = (k + uTime * 0.006) * 6.2831853 + aP.x * 2.45 / uCount, open = smoothstep(high * 0.5, high * 0.5 + 0.5, uOpen);
    float r = 1.125 + 0.012 * sin(uTime * 1.4 + k * 25.1327) + 0.07 * uPulse * (0.6 + 0.4 * cos(k * 50.265)) + (1.0 - open) * 0.9 + (aP.y * 0.5 + 0.5) * 0.15 * tall;
    vec4 w = uM * vec4(aP.z * (0.05 + 0.03 * tall), cos(a) * r, sin(a) * r, 1.0);
    vN = mat3(uM) * vec3(aN.z, cos(a) * aN.y - sin(a) * aN.x, sin(a) * aN.y + cos(a) * aN.x);
    vP = w.xyz; vQ = aP;
    vLit = (pow(0.5 + 0.5 * cos((k * 2.0 - uTime * 0.2) * 6.2831853), 9.0) + uPulse * 1.1) * open;
    gl_Position = uPV * w;
}`;
export const BLOCK_F = `${HEAD}${METAL}
in vec3 vN; in vec3 vP; in vec3 vQ; flat in float vLit; out vec4 o;
void main() {
    float slot = smoothstep(0.5, 0.38, abs(vQ.x)) * max(smoothstep(0.5, 0.36, abs(vQ.y)) * step(0.97, abs(vQ.z)), smoothstep(0.34, 0.22, abs(vQ.z)) * step(0.97, vQ.y));
    vec3 c = metal(normalize(vN), normalize(-vP), vec3(0.055, 0.066, 0.063)) + GREEN * smoothstep(-0.4, -1.0, vQ.y) * (0.35 + vLit * 0.6);
    o = vec4(mix(c, mix(GREEN, MINT, 0.15 + 0.5 * min(vLit, 1.0)) * (0.2 + 2.1 * vLit), slot), 1.0);
}`;

// ── La graduation, comme le cadran d'un appareil de mesure
export const DIAL_V = `${HEAD}
in vec2 aP; uniform mat4 uPV, uM; uniform float uCount, uTime, uOpen; out float vA;
void main() {
    float i = float(gl_InstanceID), k = i / uCount, big = mod(i, 10.0) < 0.5 ? 1.0 : 0.0, a = (k - uTime * 0.01) * 6.2831853;
    float r = 1.365 + (aP.y * 0.5 + 0.5) * mix(0.022, 0.06, big), w = aP.x * mix(0.0032, 0.0055, big);
    vA = (0.22 + 0.5 * big + 0.9 * pow(0.5 + 0.5 * cos((k + uTime * 0.09) * 6.2831853), 24.0)) * smoothstep(0.6, 1.0, uOpen - 0.3 * k);
    gl_Position = uPV * uM * vec4(0.0, cos(a) * r - sin(a) * w, sin(a) * r + cos(a) * w, 1.0);
}`;
export const DIAL_F = `${HEAD}
in float vA; out vec4 o;
void main() { o = vec4(GREEN * vA, 0.0); }`;

// ── Le passage tendu dans l'anneau : des filaments y tournent, une onde part du centre à chaque valeur
export const VEIL_V = `${HEAD}
in vec2 aP; uniform mat4 uSeen; uniform float uRadius; out vec2 vQ;
void main() { vQ = aP * 2.7; gl_Position = uSeen * vec4(0.0, vQ * uRadius, 1.0); }`;
export const VEIL_F = `${HEAD}
in vec2 vQ; uniform float uTime, uPulse; uniform vec2 uWave; out vec4 o;
void main() {
    float r = length(vQ), a = atan(vQ.y, vQ.x), l = log(r + 0.12), inside = 1.0 - smoothstep(0.93, 0.97, r);
    float arms = 0.5 + 0.5 * sin(a * 3.0 + l * 5.0 + uTime * 1.5 + 1.1 * sin(r * 8.0 - uTime * 1.7));
    arms *= 0.45 + 0.55 * sin(a * 8.0 - l * 9.0 - uTime * 1.1);
    float g = inside * (0.02 + 0.16 * max(arms, 0.0) * smoothstep(0.0, 0.85, r) + 0.42 * pow(r, 9.0) + uPulse * 0.2 * exp(-r * r * 2.5));
    g += smoothstep(0.97, 1.04, r) * exp(-(r - 1.0) * 6.0) * (0.24 + 0.4 * uPulse) * smoothstep(2.6, 1.6, r);
    float edge = (r - uWave.x) * 15.0;
    o = vec4(GREEN * g + mix(GREEN, MINT, 0.5) * exp(-edge * edge * (edge > 0.0 ? 9.0 : 1.0)) * uWave.y, 0.0);
}`;

// ── Les traînées : de longs fils courbés par le tourbillon, rouges et gris avant l'anneau, verts et droits après
export const RIBBON_V = `${HEAD}${FLOW}
in vec2 aP; in vec4 aSeed; in vec2 aLane; uniform float uPx;
out vec3 vC; out float vY;
void main() {
    float head = mix(uSpan.x, uSpan.y, fract(aSeed.x + uTime * uSpeed)), rnd = fract(aSeed.w * 7.31);
    float s = head - (0.3 + 1.7 * aSeed.w * aSeed.w) * (1.0 + 0.8 * exp(-head * head * 0.25)) * (1.0 - aP.x);
    vec4 A = dodge(uSeen * vec4(route(s, aSeed, aLane), 1.0)), B = dodge(uSeen * vec4(route(s + 0.03, aSeed, aLane), 1.0));
    vec2 d = (B.xy / B.w - A.xy / A.w) * uRes, side = normalize(vec2(-d.y, d.x) + 1e-5);
    float px = uPx / A.w * (0.5 + 0.8 * rnd), tidy = smoothstep(-0.15, 0.15, s);
    A.xy += side * aP.y * max(px, 1.1) / uRes * 2.0 * A.w;
    vec3 dust = mix(vec3(0.46, 0.43, 0.44), RED, step(0.5, rnd)) * (0.2 + 0.3 * aSeed.w);
    vC = (mix(dust, GREEN * 0.55, tidy) * aP.x * aP.x + mix(RED * 0.4, MINT * 0.8, tidy) * pow(aP.x, 14.0) + MINT * exp(-s * s * 7.0) * 0.8 * aP.x) * ends(s) * hush(A) * min(px / 1.1, 1.0);
    vY = aP.y; gl_Position = A;
}`;
export const RIBBON_F = `${HEAD}
in vec3 vC; in float vY; out vec4 o;
void main() { o = vec4(vC * (1.0 - vY * vY), 0.0); }`;

// ── La poussière : des points qui scintillent dans le courant
export const DUST_V = `${HEAD}${FLOW}
in vec4 aSeed; in vec2 aLane; uniform float uPx; out vec3 vC;
void main() {
    float s = mix(uSpan.x, uSpan.y, fract(aSeed.x + uTime * uSpeed)), rnd = fract(aSeed.w * 9.17), tidy = smoothstep(-0.15, 0.15, s);
    vec4 A = dodge(uSeen * vec4(route(s, aSeed, aLane), 1.0));
    float px = uPx / A.w * (1.3 + 1.8 * rnd + 7.0 * pow(rnd, 22.0) * (1.0 - tidy));
    vC = (mix(mix(vec3(0.55), RED, step(0.4, rnd)) * 0.7, mix(GREEN, MINT, 0.4), tidy) + MINT * exp(-s * s * 9.0)) * (0.55 + 0.45 * sin(uTime * (1.0 + 3.0 * rnd) + aSeed.w * 40.0)) * ends(s) * hush(A) * min(px / 2.0, 1.0);
    gl_PointSize = max(px, 2.0); gl_Position = A;
}`;
export const DUST_F = `${HEAD}
in vec3 vC; out vec4 o;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; o = vec4(vC * max(exp(-dot(q, q) * 3.2) - 0.045, 0.0), 0.0); }`;

// ── Les chiffres : ils se retournent dans tous les sens, puis s'alignent comme dans une feuille de calcul
export const DIGIT_V = `${HEAD}${FLOW}
in vec2 aP; in vec4 aSeed; in vec2 aLane; uniform float uCount, uSize;
out vec2 vUv; out vec3 vC;
void main() {
    float s = mix(uSpan.x, uSpan.y, fract(aSeed.x + uTime * uSpeed)), tidy = smoothstep(0.0, 1.5, s), rnd = fract(aSeed.w * 5.7);
    float turn = (1.0 - tidy) * (aSeed.w * 6.2832 + uTime * (rnd - 0.5) * 2.4), flip = mix(cos(uTime * (0.6 + rnd) + aSeed.w * 30.0), 1.0, tidy), c = cos(turn), t = sin(turn);
    vec4 w = uFlow * vec4(route(s, aSeed, aLane), 1.0);
    w.xy += mat2(c, t, -t, c) * (aP * vec2(flip, 1.0)) * uSize * mix(0.8 + 1.1 * rnd * rnd, mix(1.0, 0.72, smoothstep(uBase.x - 1.8, uBase.x, s)), tidy);
    float n = floor(aSeed.w * uCount) + step(s, 0.0) * floor(uTime * 1.5 + rnd * 9.0);
    vUv = vec2((mod(n, uCount) + aP.x * 0.5 + 0.5) / uCount, 0.5 - aP.y * 0.5);
    vC = (mix(mix(vec3(0.5), RED, step(0.45, rnd)) * 0.62, mix(GREEN, MINT, 0.25) * 0.8, smoothstep(-0.2, 0.2, s)) + MINT * exp(-s * s * 6.0) * 0.8) * ends(s);
    gl_Position = dodge(uPV * w); vC *= hush(gl_Position);
}`;
export const DIGIT_F = `${HEAD}
in vec2 vUv; in vec3 vC; uniform sampler2D uMap; out vec4 o;
void main() { o = vec4(vC * texture(uMap, vUv).a, 0.0); }`;

// ── Les étincelles : une gerbe à chaque valeur corrigée
export const SPARK_V = `${HEAD}
in vec2 aP; in vec4 aSeed; uniform mat4 uSeen; uniform float uBurst[3], uRadius, uPx; uniform vec2 uRes;
out vec3 vC; out float vY;
vec4 fly(float t) {
    float a = aSeed.x * 6.2831853 + t * 0.8, e = (1.0 - exp(-2.8 * t)) / 2.8;
    return uSeen * vec4((0.3 + 2.6 * aSeed.z) * e, (0.12 + (0.6 + 3.4 * aSeed.y * aSeed.y) * e) * uRadius * vec2(sin(a), cos(a)), 1.0);
}
void main() {
    float t = uBurst[gl_InstanceID % 3], life = 0.4 + 0.9 * aSeed.w, q = t / life;
    if (q <= 0.0 || q >= 1.0) { gl_Position = vec4(3.0, 3.0, 0.0, 1.0); return; }
    vec4 A = fly(t), B = fly(max(t - 0.05, 0.0));
    vec2 d = (A.xy / A.w - B.xy / B.w) * uRes, side = normalize(vec2(-d.y, d.x) + 1e-5);
    vec4 p = mix(B, A, aP.x);
    p.xy += side * aP.y * max(uPx / A.w * 0.9, 1.1) / uRes * 2.0 * p.w;
    vC = mix(vec3(1.0, 0.75, 0.7), mix(MINT, GREEN, q), smoothstep(0.0, 0.25, q)) * (1.0 - q) * (1.0 - q) * 2.6 * aP.x; vY = aP.y;
    gl_Position = p;
}`;

// ── La base où tout se charge : des disques empilés, chacun s'allume quand sa valeur arrive
export const BASE_V = `${HEAD}
in vec3 aP; in vec3 aN; uniform mat4 uPV, uM; uniform float uGap, uHeat[5];
out vec3 vN; out vec3 vP; out vec3 vQ; flat out float vK; flat out float vHeat;
void main() {
    vK = float(gl_InstanceID); vHeat = uHeat[gl_InstanceID]; vQ = aP;
    vec4 w = uM * vec4(aP.x, aP.y + (2.0 - vK) * uGap, aP.z, 1.0);
    vP = w.xyz; vN = mat3(uM) * aN; gl_Position = uPV * w;
}`;
export const BASE_F = `${HEAD}${METAL}
in vec3 vN; in vec3 vP; in vec3 vQ; flat in float vK; flat in float vHeat;
uniform float uTime, uCore; out vec4 o;
void main() {
    float a = atan(vQ.z, vQ.x), r = length(vQ.xz), side = smoothstep(0.985, 0.995, r), top = step(0.5, vQ.y / 0.17);
    float run = pow(0.5 + 0.5 * cos(a + uTime * 1.3 + vK * 1.4), 14.0), groove = smoothstep(0.034, 0.018, abs(vQ.y)) * side;
    vec3 c = metal(normalize(vN), normalize(-vP), mix(vec3(0.045, 0.056, 0.053), GREEN * 0.4, vHeat * 0.4));
    c = mix(c, mix(GREEN, MINT, 0.15 + 0.5 * max(run, vHeat)) * (0.4 + 0.9 * run + 1.9 * vHeat), groove);
    // Pistes gravées sur le dessus
    float track = smoothstep(0.42, 0.5, abs(fract(r * 11.0) - 0.5)) * smoothstep(0.2, 0.3, r) * smoothstep(0.93, 0.9, r);
    c += GREEN * track * step(0.99, abs(normalize(vN).y) + 0.12) * top * (0.12 + 0.6 * pow(0.5 + 0.5 * cos(a * 2.0 + uTime * 0.9 - r * 3.0), 6.0) + vHeat * 0.5);
    o = vec4(mix(c, vec3(0.01, 0.05, 0.037) + GREEN * vHeat * 0.2, uCore), 1.0);
}`;

// ── Finition ──────────────────────────────────────────────────────────────────

export const FULL_V = `${HEAD}
out vec2 vUv;
void main() { vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0); }`;
// Ce qui brille, quatre fois plus petit
export const BRIGHT_F = `${HEAD}
in vec2 vUv; uniform sampler2D uMap; uniform vec2 uStep; out vec4 o;
void main() {
    vec3 c = vec3(0.0);
    for (int i = 0; i < 4; i++) {
        vec3 t = clamp(texture(uMap, vUv + vec2(i & 1, i >> 1) * uStep * 2.0 - uStep).rgb, 0.0, 64.0);
        float peak = max(t.r, max(t.g, t.b));
        c += t * smoothstep(0.4, 1.7, peak) / (1.0 + peak * 0.25);
    }
    o = vec4(c * 0.25, 1.0);
}`;
export const DOWN_F = `${HEAD}
in vec2 vUv; uniform sampler2D uMap; uniform vec2 uStep; out vec4 o;
void main() {
    o = (texture(uMap, vUv) * 4.0 + texture(uMap, vUv - uStep) + texture(uMap, vUv + uStep) + texture(uMap, vUv + vec2(uStep.x, -uStep.y)) + texture(uMap, vUv - vec2(uStep.x, -uStep.y))) / 8.0;
}`;
export const UP_F = `${HEAD}
in vec2 vUv; uniform sampler2D uMap; uniform vec2 uStep; uniform float uPower; out vec4 o;
void main() {
    vec2 h = uStep * 0.5;
    vec4 c = texture(uMap, vUv + vec2(-h.x * 2.0, 0.0)) + texture(uMap, vUv + vec2(h.x * 2.0, 0.0)) + texture(uMap, vUv + vec2(0.0, h.y * 2.0)) + texture(uMap, vUv - vec2(0.0, h.y * 2.0));
    c += (texture(uMap, vUv + h) + texture(uMap, vUv - h) + texture(uMap, vUv + vec2(h.x, -h.y)) + texture(uMap, vUv - vec2(h.x, -h.y))) * 2.0;
    o = c / 12.0 * uPower;
}`;
// Des rayons partent de l'anneau
export const RAYS_F = `${HEAD}${HASH}
in vec2 vUv; uniform sampler2D uMap; uniform vec2 uAt; uniform int uSteps; out vec4 o;
void main() {
    vec3 c = vec3(0.0); float k = 1.0, sum = 0.0, from = hash(gl_FragCoord.xy);
    for (int i = 0; i < uSteps; i++) { c += textureLod(uMap, mix(vUv, uAt, (float(i) + from) / float(uSteps) * 0.72), 0.0).rgb * k; sum += k; k *= 0.92; }
    o = vec4(c / sum, 1.0);
}`;
export const FINAL_F = `${HEAD}${HASH}
in vec2 vUv; uniform sampler2D uScene, uGlow, uRays; uniform vec2 uAt, uShock; uniform float uAspect, uFade; out vec4 o;
void main() {
    // L'onde de choc tord un instant ce qu'elle traverse
    vec2 d = (vUv - uAt) * vec2(uAspect, 1.0); float r = length(d);
    vec2 uv = vUv - d / max(r, 1e-4) / vec2(uAspect, 1.0) * exp(-pow((r - uShock.x) * 15.0, 2.0)) * uShock.y * 0.011;
    vec3 c = texture(uScene, uv).rgb + texture(uGlow, uv).rgb * 0.85 + texture(uRays, uv).rgb * 0.45;
    // Les fortes lumières blanchissent en douceur au lieu de saturer
    float peak = max(c.r, max(c.g, c.b));
    c = mix(c, vec3(peak), 0.5 * smoothstep(0.85, 3.2, peak));
    c = mix(c, 0.7 + 0.3 * (1.0 - exp(-(c - 0.7) / 0.3)), step(0.7, c));
    c += (hash(gl_FragCoord.xy + 7.0) - 0.5) / 255.0 * smoothstep(0.0, 0.03, peak - PAGE.r);
    o = vec4(mix(PAGE, c, uFade * smoothstep(0.0, 0.07, vUv.y) * smoothstep(1.0, 0.93, vUv.y)), 1.0);
}`;
