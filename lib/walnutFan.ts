import { Camera, GLTFLoader, Program, Quat, Renderer, Transform, Vec3, type GLTFProgram } from "ogl";

const vertex = `
attribute vec3 position, normal;
attribute vec2 uv;
uniform mat4 projectionMatrix, modelViewMatrix, modelMatrix;
varying vec3 p, n;
varying vec2 grainUV;
void main(){
  grainUV = uv;
  p = (modelMatrix * vec4(position, 1.)).xyz;
  n = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

// Keep the moving softboxes from the original studio loop. The walnut grain
// follows the mesh UVs so it stays attached to the blades as they turn.
const fragment = `
precision highp float;
varying vec3 p, n;
uniform vec3 cameraPosition;
varying vec2 grainUV;
uniform sampler2D walnut;
uniform vec3 baseColor;
uniform float textured, roughness, metallic;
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
  float gloss = mix(84., 12., roughness);
  vec2 fill = softbox(vec3(1.55*phase.y,-4.,2.),normal,reflection,gloss);
  vec2 key = softbox(vec3(3.+1.4*phase.x,2.2,3.-1.25*phase.y),normal,reflection,gloss);
  vec2 strip = softbox(vec3(-3.3,-.7+1.7*phase.y,2.8+2.4*phase.x),normal,reflection,gloss);
  vec2 rim = softbox(vec3(-3.,1.,-2.),normal,reflection,gloss);
  vec2 back = softbox(vec3(1.,-2.,-2.),normal,reflection,gloss);
  float light = .50 + .72*fill.x + .49*key.x + .36*strip.x + .52*rim.x + .54*back.x;
  float shine = .5*fill.y + .6*key.y + .8*strip.y + rim.y + .48*back.y + .32*edge;
  float radius = length(p.xz);
  float contact = 1. - .31*exp(-5.*abs(radius-.84)-6.*abs(p.y+.25))
                     - .26*exp(-12.*abs(radius-.45)-20.*abs(p.y+.5))
                     - .23*exp(-8.*abs(p.y-1.6)-7.*radius);
  vec3 albedo = baseColor;
  if (textured > .5) albedo *= pow(texture2D(walnut,grainUV).rgb,vec3(2.2));
  float polish = 1. - smoothstep(.28,.56,roughness);
  float specular = mix(.023,.41,polish*polish) + .25*metallic;
  if (textured < .5) albedo *= .55;
  vec3 color = (albedo * light + specular * shine) * contact;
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
  const response = await fetch("/gm-wood.glb", { signal });
  if (!response.ok) throw new Error("Fan mesh unavailable");
  const data = GLTFLoader.unpackGLB(await response.arrayBuffer());
  signal.throwIfAborted();
  const renderer = new Renderer({ canvas, ...options });
  const { gl } = renderer;
  const model = await GLTFLoader.parse(gl, data, "/");
  // OGL parses the GLB before its embedded JPEG has finished decoding.
  // Wait for the texture even when reduced motion only draws one frame.
  const image = model.images[0] as HTMLImageElement;
  try {
    await image.decode();
  } finally {
    URL.revokeObjectURL(image.src);
  }
  signal.throwIfAborted();
  const scene = new Transform();
  model.scene.forEach((node) => node.setParent(scene));
  const rotor = model.nodes.find((node) => node.name === "Rotor");
  if (!rotor) throw new Error("Missing rotor");
  const phase = { value: [0, 1] };
  const uniforms = {
    phase,
    walnut: { value: model.textures[0] },
    textured: { value: 0 },
    baseColor: { value: [1, 1, 1] },
    roughness: { value: 0 },
    metallic: { value: 0 },
  };
  const program = new Program(gl, { vertex, fragment, uniforms });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) throw new Error("Studio shader unavailable");
  for (const { primitives } of model.meshes) {
    for (const mesh of primitives) {
      const material = (mesh.program as GLTFProgram).gltfMaterial;
      const color = material.baseColorFactor.slice(0, 3);
      mesh.program.remove();
      mesh.program = program;
      mesh.onBeforeRender(() => {
        uniforms.textured.value = material.baseColorTexture ? 1 : 0;
        uniforms.baseColor.value = color;
        uniforms.roughness.value = material.roughnessFactor;
        uniforms.metallic.value = material.metallicFactor;
      });
    }
  }
  // A slightly wider field keeps the longer walnut blades inside the canvas.
  const halfFovTangent = 18 / (59 * aspect);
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
    const elevation = 0.56 + 0.145 * s + 0.14 * u;
    const yaw = 0.32 * s;
    const radius = distance * Math.cos(elevation);
    // glTF swaps the Blender Z-up scene to Y-up.
    camera.position.set(Math.sin(yaw) * radius, -Math.sin(elevation) * distance, Math.cos(yaw) * radius);
    camera.lookAt([0.06 * s, 0.41 - 0.33 * u, 0]);
    camera.quaternion.rotateZ(-0.21 + 0.14 * s);
    // Preserve the hub's camera-space position, including its depth. A drag
    // changes only the viewing angle, never the framing of the current shot.
    if (returnStep) orbit.slerp(identity, returnStep).normalize();
    camera.position.applyQuaternion(inverse.inverse(camera.quaternion));
    camera.quaternion.multiply(orbit);
    camera.position.applyQuaternion(camera.quaternion);
    const bladePhase = a + (bladeLead * 2 * Math.PI) / duration;
    rotor!.rotation.y = -0.22 + bladePhase + 0.24 * Math.sin(bladePhase);
    renderer.render({ scene, camera });
  }
  function dispose() {
    for (const mesh of model.meshes) for (const part of mesh.primitives) part.geometry.remove();
    for (const texture of model.textures) gl.deleteTexture(texture.texture);
    program.remove();
    if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return { draw, rotate, resize, dispose, duration };
}
