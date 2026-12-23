// <box-3d>: a cardboard box that turns while the pointer is over it. Built into box-3d.js by build.mjs.
//   speed="5"              seconds per full turn
//   hover-target=".card"   spin when this surrounding element is hovered, not only the box itself
import { Box3, DirectionalLight, Group, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, CanvasTexture,
  PMREMGenerator, Scene, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import glb from './box.glb';

const TURN = Math.PI * 2;
const still = matchMedia('(prefers-reduced-motion: reduce)');

class Box3D extends HTMLElement {
  angle = 0; velocity = 0; lift = 0; hovering = false; settle = null; frame = 0; last = 0;

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' }).innerHTML =
      '<style>:host{display:block;position:relative;width:100%;max-width:320px;aspect-ratio:240/211}' +
      'canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      'slot{position:absolute;inset:0}::slotted(img){width:100%;height:100%;object-fit:contain}[hidden]{display:none}</style><slot></slot>';
    if (!this.hasAttribute('role')) this.setAttribute('role', 'img');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Cardboard box');
    const selector = this.getAttribute('hover-target');
    const target = (selector && this.closest(selector)) || this;
    this.off = new AbortController();
    const on = (el, type, fn) => el.addEventListener(type, fn, { signal: this.off.signal });
    // pointermove too: the pointer may already be resting here when the script loads, and then no enter event comes
    for (const type of ['pointerenter', 'pointermove']) on(target, type, e => e.pointerType !== 'touch' && !this.hovering && this.start());
    on(target, 'pointerleave', e => e.pointerType !== 'touch' && this.stop());
    on(target, 'pointerup', e => e.pointerType === 'touch' && this.turnOnce());
    on(still, 'change', () => still.matches && this.reset());
    this.sizes = new ResizeObserver(() => this.resize());
    this.sizes.observe(this);
    this.load().catch(err => { console.warn('box-3d: showing the still picture instead.', err); this.dispose(); });
  }

  disconnectedCallback() { this.off.abort(); this.sizes.disconnect(); this.dispose(); }

  async load() {
    const run = (this.run = {});
    const renderer = (this.renderer = new WebGLRenderer({ alpha: true, antialias: true }));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.hidden = true;
    renderer.domElement.addEventListener('webglcontextrestored', () => this.draw());
    this.shadowRoot.append(renderer.domElement);

    const scene = (this.scene = new Scene());
    const pmrem = new PMREMGenerator(renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    scene.environment = this.env.texture;
    scene.environmentIntensity = 0.2;
    // The lights stay with the viewer, so every side changes tone as it turns past them.
    for (const [x, y, z, ...rgb] of [[0, 1, 0, 2.65, 3.15, 3.95], [0, 0, 1, 2.2, 2, 1.6], [1, 0, 0, 1.65, 1.13, .6]]) {
      const light = new DirectionalLight(); light.color.setRGB(...rgb); light.position.set(x, y, z); scene.add(light);
    }
    // Same viewpoint as the original picture.
    const cam = (this.camera = new OrthographicCamera(-1, 1, 1, -1, 3, 7)); const up = 25.9 * Math.PI / 180;
    cam.position.set(Math.cos(up) * 5 / Math.SQRT2, Math.sin(up) * 5, Math.cos(up) * 5 / Math.SQRT2);
    cam.lookAt(0, 0, 0);

    const loader = new GLTFLoader();
    // Plain <img> texture loading: works under stricter Content-Security-Policies than fetch(blob:).
    loader.register(p => { p.textureLoader = new TextureLoader(p.options.manager); return { name: 'img-textures' }; });
    const { scene: model } = await loader.parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), '');
    if (this.run !== run) return;
    const mid = new Box3().setFromObject(model).getCenter(new Vector3());
    model.position.sub(mid);
    this.pivot = new Group(); this.pivot.add(model); scene.add(this.pivot);

    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(40,44,52,1)'); r.addColorStop(.55, 'rgba(40,44,52,.72)'); r.addColorStop(.8, 'rgba(40,44,52,.2)'); r.addColorStop(1, 'rgba(40,44,52,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace;
    this.shadow = new Mesh(new PlaneGeometry(1.5, 0.3), new MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    this.shadow.quaternion.copy(cam.quaternion); // a soft oval under the box, as in the picture
    this.shadow.position.set(0, -0.69, 0).applyQuaternion(cam.quaternion);
    this.shadow.material.depthTest = false; this.shadow.renderOrder = -1;
    scene.add(this.shadow);

    this.ready = true;
    this.resize();
    renderer.domElement.hidden = false;
    this.shadowRoot.querySelector('slot').hidden = true;
    this.dispatchEvent(new Event('load'));
    if (this.hovering) this.wake();
  }

  resize() {
    if (!this.ready || !this.clientWidth || !this.clientHeight) return;
    const w = this.clientWidth, h = this.clientHeight, cam = this.camera;
    this.renderer.setSize(w, h, false);
    const half = Math.max(0.78, 0.84 / (w / h)); // room for the corners at every angle, and the lift
    Object.assign(cam, { left: -half * w / h, right: half * w / h, top: half - 0.1, bottom: -half - 0.1 });
    cam.updateProjectionMatrix();
    this.draw();
  }

  draw() {
    if (!this.ready) return;
    this.pivot.rotation.y = this.angle;
    this.pivot.position.y = this.lift * 0.035;
    this.shadow.material.opacity = 0.15 - this.lift * 0.04;
    this.shadow.scale.setScalar(1 + this.lift * 0.05);
    this.renderer.render(this.scene, this.camera);
  }

  start() { if (still.matches) return; this.hovering = true; this.settle = null; this.wake(); }
  stop() { if (!this.hovering) return; this.hovering = false; this.goHome(); this.wake(); }
  turnOnce() { if (still.matches || this.settle || !this.ready) return; this.goHome(true); this.wake(); }
  reset() { this.hovering = false; this.settle = null; this.angle = this.velocity = this.lift = 0; this.draw(); }

  // Glide on, in the same direction, until the label side faces front again.
  goHome(full) {
    const from = this.angle % TURN; let left = TURN - from;
    if (!full && from < 0.02 && this.velocity < 0.05) left = -from;
    else if (left < 0.35) left += TURN;
    const v = this.velocity, time = Math.min(Math.max(0.5, left / 2.4), v ? 2.5 * Math.abs(left) / v : 9);
    this.angle = from;
    this.settle = { from, left, v, time, t: 0 };
  }

  wake() { if (!this.frame && this.ready) { this.last = performance.now(); this.frame = requestAnimationFrame(t => this.tick(t)); } }

  tick(now) {
    this.frame = 0;
    const dt = Math.min(Math.max(now - this.last, 0) / 1000, 0.05); this.last = now;
    if (this.settle) {
      const s = this.settle; s.t = Math.min(s.t + dt, s.time);
      const u = s.t / s.time, a = s.left, b = s.v * s.time; // cubic: starts at the current speed, ends at rest
      this.angle = s.from + b * u + (3 * a - 2 * b) * u * u + (b - 2 * a) * u * u * u;
      this.velocity = (b + 2 * (3 * a - 2 * b) * u + 3 * (b - 2 * a) * u * u) / s.time;
      if (u >= 1) { this.settle = null; this.angle = this.velocity = 0; }
    } else if (this.hovering) {
      const top = TURN / (parseFloat(this.getAttribute('speed')) || 5);
      this.velocity += (top - this.velocity) * (1 - Math.exp(-dt * 5));
      this.angle = (this.angle + this.velocity * dt) % TURN;
    }
    const goal = this.hovering ? 1 : 0;
    this.lift += (goal - this.lift) * (1 - Math.exp(-dt * 6));
    if (Math.abs(goal - this.lift) < 0.002) this.lift = goal;
    this.draw();
    if (this.hovering || this.settle || this.lift !== goal) this.frame = requestAnimationFrame(t => this.tick(t));
  }

  dispose() {
    cancelAnimationFrame(this.frame); this.frame = 0; this.ready = false; this.run = null;
    this.angle = this.velocity = this.lift = 0; this.hovering = false; this.settle = null;
    this.scene?.traverse(o => { o.geometry?.dispose(); if (o.material) { for (const v of Object.values(o.material)) v?.isTexture && v.dispose(); o.material.dispose(); } });
    this.env?.dispose();
    if (this.renderer) { this.renderer.dispose(); this.renderer.forceContextLoss(); this.renderer.domElement.remove(); this.renderer = null; }
    const slot = this.shadowRoot?.querySelector('slot'); if (slot) slot.hidden = false;
  }
}
if (!customElements.get('box-3d')) customElements.define('box-3d', Box3D);
