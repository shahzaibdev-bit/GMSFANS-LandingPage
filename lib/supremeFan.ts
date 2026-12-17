import { Camera, GLTFLoader, Program, Quat, Renderer, Transform, Vec3, type GLTFProgram } from "ogl";

const vertex = `
attribute vec3 position, normal;
uniform mat4 projectionMatrix, modelViewMatrix, modelMatrix;
varying vec3 p, n;
void main(){
  p = (modelMatrix * vec4(position, 1.)).xyz;
  n = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

// Studio lights follow the same paths as the rectangular softboxes in scripts/studio.py.
// Use a broad diffuse lobe and a tighter reflected strip on the lacquer and trim.
const fragment = `
precision highp float;
varying vec3 p, n;
uniform vec3 cameraPosition;
uniform float finish;
uniform vec2 phase;

vec2 softbox(vec3 source, vec3 normal, vec3 reflection, float gloss) {
  vec3 delta = source - p;
  vec3 l = normalize(delta);
  float atten = 18. / (10. + dot(delta,delta));
  float diffuse = max(0.,dot(normal,l));
  float specular = pow(max(0.,dot(reflection,l)),gloss);
  return vec2(diffuse,specular) * atten;
}

void main(){
  vec3 normal = normalize(n);
  vec3 eye = normalize(cameraPosition - p);
  vec3 reflection = reflect(-eye, normal);
  float edge = pow(1. - clamp(dot(normal,eye),0.,1.), 4.);
  float gloss = finish == 0. ? 15. : 32.;
  vec2 fill = softbox(vec3(1.55*phase.y,-4.,2.),normal,reflection,gloss);
  vec2 key = softbox(vec3(3.+1.4*phase.x,2.2,3.-1.25*phase.y),normal,reflection,gloss);
  vec2 strip = softbox(vec3(-3.3,-.7+1.7*phase.y,2.8+2.4*phase.x),normal,reflection,gloss);
  vec2 rim = softbox(vec3(-3.,1.,-2.),normal,reflection,gloss);
  vec2 back = softbox(vec3(1.,-2.,-2.),normal,reflection,gloss);
  float light = .22 + .64*fill.x + .35*key.x + .31*strip.x + .54*rim.x + .28*back.x;
  float shine = .4*fill.y + .6*key.y + .66*strip.y + rim.y + .58*back.y + .34*edge;
  float radius = length(p.xz);
  float contact = 1. - .20*exp(-10.*abs(radius-1.)-6.*abs(p.y-.14))
                     - .23*exp(-12.*abs(radius-.42)-20.*abs(p.y+.53))
                     - .19*exp(-8.*abs(p.y-1.44)-7.*radius);
  vec3 pearl = vec3(1.,.966,.952);
  float blade = smoothstep(1.05,1.3,radius);
  vec3 color = pearl * (light + .48*shine) * contact * (1.-.085*blade);
  if (finish == 1.) color = vec3(.012);
  if (finish == 2.) color = vec3(.27,.013,.008)*(.26+light*.45+shine*2.) + .15*shine*shine;
  if (finish == 3.) color = vec3(1.,.55,.16)*(.25*light+2.5*shine);
  if (finish == 4.) {
    float grain = sin(p.z*345.+sin(p.x*18.)*1.2+sin(p.z*67.));
    float varnish = pow(max(0.,dot(reflection,normalize(vec3(-.15,-.56,-1.)))),4.);
    color = vec3(.29,.066,.033)*(light+.042*grain) + vec3(.42,.34,.32)*(shine+.76*varnish);
  }
  // Compress highlights smoothly towards white.
  color = max(color, vec3(0.));
  color = min(color, .72 + .28*(1.-exp(-max(color-.72,0.)/.28)));
  gl_FragColor = vec4(pow(color,vec3(.45455)), 1.);
}`;

const frameAspect = 1200 / 1100;
// Spare vertical render area for blades pointing straight up or down. Keep the
// original horizontal lens and image width, including during free rotation.
const overscan = 1.15;
const aspect = frameAspect / overscan;
const duration = 8;

export async function createFan(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const options = { alpha: true, antialias: true, premultipliedAlpha: true };
  if (!canvas.getContext("webgl2", options)) throw new Error("WebGL 2 unavailable");
  const response = await fetch("/supreme-1020.glb", { signal });
  if (!response.ok) throw new Error("Fan mesh unavailable");
  const data = GLTFLoader.unpackGLB(await response.arrayBuffer());
  signal.throwIfAborted();
  const renderer = new Renderer({ canvas, ...options });
  const { gl } = renderer;
  const model = await GLTFLoader.parse(gl, data, "/");
  const scene = new Transform();
  model.scene.forEach((node) => node.setParent(scene));
  const rotor = model.nodes.find((node) => node.name === "Rotor");
  if (!rotor) throw new Error("Missing rotor");
  const phase = { value: [0, 1] };
  const materials = ["Pearl enamel", "Obsidian", "Recesses", "Champagne", "Walnut"];
  const program = new Program(gl, { vertex, fragment, uniforms: { phase, finish: { value: 0 } } });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) throw new Error("Studio shader unavailable");
  for (const { primitives } of model.meshes) {
    for (const mesh of primitives) {
      const finish = materials.indexOf((mesh.program as GLTFProgram).gltfMaterial.name);
      mesh.program.remove();
      mesh.program = program;
      mesh.onBeforeRender(() => {
        program.uniforms.finish.value = finish;
      });
    }
  }
  // Convert the original 62mm camera's horizontal field of view to a vertical one.
  const halfFovTangent = 18 / (62 * aspect);
  const camera = new Camera(gl, {
    aspect,
    fov: (360 / Math.PI) * Math.atan(halfFovTangent),
    near: 1,
    far: 30,
  });
  const orbit = new Quat();
  const identity = new Quat();
  const inverse = new Quat();
  const axis = new Vec3();
  const delta = new Quat();
  // Rotate about screen axes, even after crossing the top or bottom of the fan.
  function rotate(dx: number, dy: number) {
    const angle = Math.hypot(dx, dy);
    if (!angle) return;
    axis.set(-dy / angle, -dx / angle, 0);
    orbit.multiply(delta.fromAxisAngle(axis, angle)).normalize();
  }
  function resize() {
    const frame = canvas.parentElement!;
    const width = Math.min(frame.clientWidth, frame.clientHeight * frameAspect);
    const pixels = Math.max(1, Math.round(Math.min(1500, width * Math.min(2, devicePixelRatio))));
    renderer.setSize(pixels, Math.round(pixels / aspect));
    canvas.style.removeProperty("width");
    canvas.style.height = overscan * 100 + "%";
    canvas.style.top = (1 - overscan) * 50 + "%";
  }
  function draw(seconds: number, bladeLead = 0, returnStep = 0) {
    const a = (seconds * 2 * Math.PI) / duration;
    const s = Math.sin(a),
      c = Math.cos(a);
    phase.value[0] = s;
    phase.value[1] = c;
    const u = (1 - c) * 0.5;
    const distance = 15.55 - 0.72 * u;
    const elevation = 0.46 + 0.145 * s + 0.21 * u;
    const yaw = 0.32 * s;
    const radius = distance * Math.cos(elevation);
    // glTF swaps the Blender Z-up scene to Y-up.
    camera.position.set(Math.sin(yaw) * radius, -Math.sin(elevation) * distance, Math.cos(yaw) * radius);
    camera.lookAt([0.06 * s, 0.41 - 0.33 * u, 0]);
    camera.quaternion.rotateZ(-0.33 + 0.14 * s);
    // Preserve the hub's camera-space position, including its depth. A drag
    // changes only the viewing angle, never the framing of the current shot.
    if (returnStep) orbit.slerp(identity, returnStep).normalize();
    camera.position.applyQuaternion(inverse.inverse(camera.quaternion));
    camera.quaternion.multiply(orbit);
    camera.position.applyQuaternion(camera.quaternion);
    const bladePhase = a + (bladeLead * 2 * Math.PI) / duration;
    rotor!.rotation.y = -0.31 + bladePhase + 0.24 * Math.sin(bladePhase);
    renderer.render({ scene, camera });
  }
  function dispose() {
    for (const mesh of model.meshes) for (const part of mesh.primitives) part.geometry.remove();
    program.remove();
    if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return { draw, rotate, resize, dispose, duration };
}
