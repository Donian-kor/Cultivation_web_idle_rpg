// 12성 돌파 가능 시 불꽃 오오라 (Three.js fire shader)
import * as THREE from '../vendor/three.module.js';

let scene, camera, renderer, material, mesh, container, resizeObserver;
let visible = false;
let rafId = null;
let currentFireColor = new THREE.Color(1.0, 0.55, 0.05);

const vert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const frag = `
  #define NUM_OCTAVES 4
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec3 uColor;
  varying vec2 vUv;

  float rand(vec2 n) {
    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 ip = floor(p);
    vec2 u = fract(p);
    u = u * u * (3.0 - 2.0 * u);
    float res = mix(
      mix(rand(ip), rand(ip + vec2(1.0, 0.0)), u.x),
      mix(rand(ip + vec2(0.0, 1.0)), rand(ip + vec2(1.0, 1.0)), u.x), u.y);
    return res * res;
  }

  float fbm(vec2 x) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < NUM_OCTAVES; ++i) {
      v += a * noise(x);
      x = rot * x * 2.0 + shift;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    // 하단 35% 영역에만 불꽃 유지, 위로 갈수록 빠르게 페이드
    float yFade = 1.0 - uv.y;
    yFade = smoothstep(0.0, 0.35, yFade);

    // 시간에 따라 노이즈 이동 (천천히)
    vec2 newUv = uv + vec2(0.0, -uTime * 0.06);
    float scale = 5.0;
    vec2 p = newUv * scale;
    float n = fbm(p + fbm(p + uTime * 0.05));

    // 불꽃 강도
    float flame = n * yFade * 1.5;
    flame = smoothstep(0.25, 0.75, flame);

    // 색상: 사용자 지정 색상 → 밝은 노란색
    vec3 innerColor = vec3(1.0, 0.95, 0.4);
    vec3 color = mix(uColor, innerColor, flame * 0.5);

    // 알파
    float alpha = flame * yFade * 0.8;
    alpha *= smoothstep(0.0, 0.1, uv.x) * smoothstep(0.0, 0.1, 1.0 - uv.x);

    gl_FragColor = vec4(color, alpha);
  }
`;

function init(containerEl) {
  if (scene) return;
  container = containerEl;
  if (!container) return;

  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth || 300, container.clientHeight || 400);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
  container.appendChild(renderer.domElement);

  material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(300, 400) },
      uColor: { value: currentFireColor.clone() },
    },
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
  });

  const geo = new THREE.PlaneGeometry(2, 2);
  mesh = new THREE.Mesh(geo, material);
  scene.add(mesh);

  // 리사이즈
  resizeObserver = new ResizeObserver(() => {
    if (!container) return;
    const w = container.clientWidth || 300;
    const h = container.clientHeight || 400;
    renderer.setSize(w, h);
    material.uniforms.uResolution.value.set(w, h);
  });
  resizeObserver.observe(container);
}

function animate() {
  if (!visible) { rafId = null; return; }
  if (material) {
    material.uniforms.uTime.value += 0.016;
    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);
}

export function showFire(containerEl) {
  if (!scene || !renderer || (renderer.domElement && !renderer.domElement.isConnected)) {
    // 씬이 없거나 캔버스가 DOM에서 제거되었으면 재초기화
    if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null; }
    if (renderer) { renderer.dispose(); renderer.domElement?.remove(); renderer = null; }
    if (material) { material.dispose(); material = null; }
    if (mesh) { mesh.geometry.dispose(); mesh = null; }
    scene = null;
    camera = null;
    init(containerEl);
  }
  if (!renderer) return;
  container = containerEl || container;
  // 캔버스가 컨테이너에 없으면 다시 추가
  if (container && renderer.domElement && !container.contains(renderer.domElement)) {
    container.appendChild(renderer.domElement);
  }
  visible = true;
  if (!rafId) animate();
}

export function hideFire() {
  visible = false;
}

export function setFireColor(hex) {
  currentFireColor.set(hex);
  if (!material) return;
  material.uniforms.uColor.value.copy(currentFireColor);
}

export function destroyFire() {
  visible = false;
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null; }
  if (renderer) { renderer.dispose(); renderer.domElement.remove(); renderer = null; }
  if (material) { material.dispose(); material = null; }
  if (mesh) { mesh.geometry.dispose(); mesh = null; }
  scene = null;
  camera = null;
  container = null;
}
