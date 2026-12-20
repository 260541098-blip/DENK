import * as T from '/vendor/three/three.module.js'
export function buildBronze(scene,base,s,mini=false){
    base.scale.setScalar(0.01045);
    const materials = {};
    const arms = [];
    const eyes = [];
    const cache = new Map();

    if (!mini) {
    // Yerel stüdyo yansıma haritası
    const studio = document.createElement('canvas');
    studio.width = 1024;
    studio.height = 512;
    const cx = studio.getContext('2d');
    cx.fillStyle = '#24202a';
    cx.fillRect(0, 0, 1024, 512);
    for (const [x, y, w, h, c] of [
      [0, 50, 1024, 35, '#bfcde6'], [90, 70, 90, 300, '#fff2d9'],
      [205, 60, 15, 310, 'white'], [410, 130, 100, 175, '#af9681'],
      [610, 100, 32, 190, 'white'], [825, 90, 130, 185, '#f7e8d1'], [0, 409, 1024, 29, '#867569'],
    ]) {
      cx.fillStyle = c;
      cx.fillRect(x, y, w, h);
    }
    const env = new T.CanvasTexture(studio);
    env.mapping = T.EquirectangularReflectionMapping;
    env.colorSpace = T.SRGBColorSpace;
    scene.environment = env;

    let seed = 173;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const data = new Uint8Array(256 * 256 * 4);
    for (let i = 0; i < data.length; i += 4) {
      const g = rand() < 0.024 ? 98 : 196 + rand() * 59;
      data.set([g, g, g, 255], i);
    }
    const map = new T.DataTexture(data, 256, 256);
    map.needsUpdate = true;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true;

    for (const [k, color] of Object.entries({ B: s.B, O: s.O, W: s.W, C: s.C, D: '#231e21', A: '#69432e', L: '#ffda65', R: '#bc3409' })) {
      const lit = 'CLR'.includes(k);
      materials[k] = new T.MeshStandardMaterial({
        color,
        metalness: lit ? 0.2 : 0.83,
        roughness: k === 'D' ? 0.48 : 0.29,
        map: lit ? null : map,
        roughnessMap: lit ? null : map,
        emissive: lit ? color : 0,
        emissiveIntensity: k === 'L' ? 1.5 : 0.69,
      });
    }

    } else {
      for(const [k,color] of Object.entries({B:s.B,O:s.O,W:s.W,C:s.C,D:'#231e21',A:'#84451d',L:'#ffef9b',R:'#bc3409'})){
        const lit='CLR'.includes(k)
        materials[k]=new T.MeshPhongMaterial({color,specular:0xffe0b4,shininess:32,emissive:lit?color:0,emissiveIntensity:lit?0.8:0})
      }
    }
    const vents=[],elbows=[]
    function add(p, o, x, y, z) { p.add(o); o.position.set(x, y, z); return o; }
    function group(p, x = 0, y = 0, z = 0) { return add(p, new T.Group(), x, y, z); }
    function mesh(p, m, g, x, y, z) { return add(p, new T.Mesh(g, materials[m]), x, y, z); }
    const unit = new T.SphereGeometry(1, mini?12:32, mini?8:20);
    function ball(p, m, x, y, z, w, h = w, d = w) { const o = mesh(p, m, unit, x, y, z); o.scale.set(w, h, d); return o; }
    function shell(p, m, x, y, z, points, d = 1, bevel = 0) {
      const pts = points.map(([h, w]) => new T.Vector2(w, h));
      const g = new T.LatheGeometry([new T.Vector2(0, points[0][0]), ...pts, new T.Vector2(0, points.at(-1)[0])], mini?16:40);
      if (bevel) {
        const v = g.attributes.position;
        for (let i = 0; i < v.count; i++) v.setY(i, v.getY(i) + bevel * Math.abs(v.getX(i)));
        g.computeVertexNormals();
      }
      const o = mesh(p, m, g, x, y, z);
      o.scale.z = d;
      return o;
    }
    function armorBox(p, m, x, y, z, w, h, d, a = 0) {
      const shape = new T.Shape();
      const u = w / 2;
      const v = h / 2;
      const r = Math.min(3, u * 0.5, v * 0.5);
      shape.moveTo(-u + r, -v);
      for (const [X, Y] of [[u - r, -v], [u, -v + r], [u, v - r], [u - r, v], [-u + r, v], [-u, v - r], [-u, -v + r]]) shape.lineTo(X, Y);
      const o = mesh(p, m, new T.ExtrudeGeometry(shape, { depth: d, bevelSize: 0.55, bevelThickness: 0.55, bevelSegments: 2 }), x, y, z - d / 2);
      o.rotation.z = a;
      return o;
    }
    function ring(p, m, x, y, z, r, w) {
      const id = r + '_' + w;
      if (!cache.has(id)) cache.set(id, new T.TorusGeometry(r, w, 10, 36));
      return mesh(p, m, cache.get(id), x, y, z);
    }
    function hub(p, x, y, z, r, turn = 0, light = true) {
      const b = group(p, x, y, z);
      b.rotation.y = turn;
      ball(b, 'D', 0, 0, 0, r, r, r * 0.34);
      for (const [f, w, m] of [[0.93, 0.079, 'O'], [0.72, 0.075, 'A'], [0.54, 0.058, light ? 'R' : 'B']]) ring(b, m, 0, 0, r * 0.26, r * f, r * w);
      ball(b, light ? 'C' : 'B', 0, 0, r * 0.31, r * 0.46, r * 0.46, r * 0.14);
      if (light) ball(b, 'L', 0, 0, r * 0.405, r * 0.31, r * 0.31, r * 0.086);
      if(!mini) for (let j = 0; j < 6; j++) ball(b, 'W', r * 0.825 * Math.cos(j * 1.047), r * 0.825 * Math.sin(j * 1.047), r * 0.31, r * 0.049);
      return b;
    }

    const root = group(base);
    const head = group(root, 0, 184, 2);
    const crown = group(head);
    const beltGem = group(root);
    const bag = group(root);

    shell(root, 'D', 0, 0, 0, [[2, 26], [49, 33], [116, 42], [151, 21], [178, 17]], 0.76);
    for (const y of [21, 36, 51, 66]) {
      const w = 23 + y * 0.144;
      shell(root, 'D', 0, y, 3, [[-8, w - 4], [5, w], [10, w]], 0.87, 0.23);
      shell(root, 'B', 0, y, 4, [[-6, w - 4], [-3, w - 1], [5, w], [9, w - 1]], 0.86, 0.23);
      armorBox(root, 'A', 0, y - 2, 4 + w * 0.86, 7, 2, 1);
    }
    shell(root, 'B', 0, 0, 0, [[70, 37], [83, 44], [107, 50], [127, 46], [144, 34]], 0.79, -0.32);
    for (const y of [71, 76, 122]) shell(root, y === 76 ? 'O' : 'A', 0, y, 0, [[-2, 39], [0, 41], [2, 40]], 0.84, -0.34);
    shell(root, 'A', 0, 0, 0, [[132, 27], [139, 34], [151, 32], [154, 29]], 0.89);
    shell(root, 'O', 0, 0, 0, [[149, 33], [152, 34], [154, 31]], 0.9);
    hub(beltGem, 0, 106, 38, 15);
    armorBox(root, 'A', 0, 130, 31, 28, 7, 6);
    for (let j = -2; j <= 2; j++) armorBox(root, 'D', j * 5, 130, 35, 2, 4, 1);
    armorBox(bag, 'A', 0, 110, -33, 57, 68, 16);
    hub(bag, 0, 111, -43, 23, Math.PI);
    for (const y of [12, 2, -8]) shell(root, 'B', 0, y, 0, [[-5, 29], [2, 35], [6, 34]], 0.7, 0.3);
    shell(root, 'B', 0, -10, 9, [[-18, 10], [0, 17], [14, 21], [18, 16]], 1);
    armorBox(root, 'O', 0, 1, 29, 22, 9, 4);

    ball(head, 'D', 0, 0, 0, 23, 30, 22);
    shell(head, 'B', 0, 0, 0, [[-18, 20], [9, 24], [22, 21], [28, 13], [29, 5]], 0.93);
    armorBox(head, 'B', 0, -13, 20, 24, 26, 9);
    armorBox(head, 'A', 0, -12, 25, 13, 18, 3);
    for (let y = -18; y <= -6; y += 4) vents.push(armorBox(head, 'D', 0, y, 27, 10, 1, 1));
    armorBox(head, 'O', 0, 5, 22, 5, 19, 4);

    for (const k of [-1, 1]) {
      const turn = (k * Math.PI) / 2;
      eyes.push(hub(head, 11 * k, 4, 20, 8.4, 0.36 * k));
      armorBox(head, 'B', 11 * k, 13, 18, 18, 6, 6, 0.28 * k);
      armorBox(head, 'A', 15 * k, -11, 15, 6, 20, 9, -0.31 * k);
      hub(head, 21 * k, -4, 0, 10, turn, false);
      for (let i = 0; i < 8; i++) {
        const a = i / 8;
        const b = (i + 1) / 8;
        const pt = (t) => new T.Vector3(k * (16 + 13 * Math.sin(t * 2.58)), 15 + 27 * t, -2 + 7 * t);
        const u = pt(a);
        const v = pt(b);
        const mid = u.clone().lerp(v, 0.5);
        const seg = mesh(crown, i % 3 === 0 ? 'A' : 'B', new T.CylinderGeometry(8 * (1 - b) + 0.2, 8 * (1 - a) + 0.5, u.distanceTo(v) + 0.6, 12), ...mid.toArray());
        seg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize());
      }
      for (const y of [85, 111, 135]) hub(bag, k * 27, y, -39, 6, Math.PI);
      hub(root, k * 29, 120, 28, 6, k * 0.49);
      hub(root, k * 36, 79, 17, 7, k * 0.82);
      armorBox(root, 'A', k * 22, 120, 33, 22, 4, 5, k * 0.47);
      const arm = group(root, 59 * k, 123, 0);
      arms.push(arm);
      ball(arm, 'D', 0, -3, 0, 23, 24, 23);
      shell(arm, 'B', 0, 0, 0, [[-18, 26], [-12, 28], [9, 25], [22, 19], [28, 9], [29, 2]], 1, -0.12);
      shell(arm, 'O', 0, -19, 0, [[-3, 28], [0, 30], [3, 28]], 1, -0.12);
      ring(arm, 'O', -11 * k, 3, 0, 27, 2.6).rotation.y = turn;
      hub(arm, k * 23, 5, 2, 15, turn);
      hub(arm, -k * 9, -8, 24, 10, 0, false);
      shell(arm, 'W', 0, -42, 0, [[-14, 14], [-11, 17], [17, 19], [23, 16]], 0.94);
      ball(arm, 'D', 0, -68, 0, 17, 19, 18);
      hub(arm, k * 15, -68, 0, 12, turn, false);
      const fore = group(arm, 0, -69, 0); elbows.push(fore);
      fore.rotation.x = -0.15;
      shell(fore, 'B', 0, 0, 0, [[-62, 12], [-53, 13], [-28, 16], [-13, 19], [-8, 17]], 0.97);
      for (const y of [-62, -54, -21]) shell(fore, y === -54 ? 'D' : 'O', 0, y, 0, [[-2, y === -21 ? 18 : 14], [2, y === -21 ? 18 : 14]]);
      hub(fore, k * 16, -24, 4, 8, turn);
      armorBox(fore, 'A', 0, -36, 14, 5, 29, 3);
      ball(fore, 'D', 0, -76, 0, 12, 17, 10);
      armorBox(fore, 'B', 0, -75, 6, 18, 15, 7);
      for (let j = -1.5; j <= 1.5; j++) {
        for (let i = 0; i < 3; i++) {
          const x = j * 5.4 - k * i * i * 1.4;
          const y = -86 - i * 6 + Math.abs(j) * 2;
          ball(fore, 'D', x, y, 2, 3.1, 4, 4);
          armorBox(fore, 'B', x, y, 5, 3.4, 4.2, 2, -k * i * 0.28);
        }
      }
      ball(fore, 'A', -k * 12, -80, 6, 4, 11, 4).rotation.z = -k * 0.43;

      const leg = group(root, k * 31, -6, 0);
      leg.rotation.z = k * 0.106;
      ball(leg, 'D', 0, 0, 0, 23, 24, 23);
      hub(leg, k * 21, -5, 0, 14, turn);
      shell(leg, 'B', 0, -2, 0, [[-76, 17], [-67, 20], [-20, 26], [-6, 24]], 0.98);
      for (const y of [-72, -21, -15]) shell(leg, y === -21 ? 'A' : 'O', 0, y, 0, [[-2, y === -72 ? 20 : 26], [2, y === -72 ? 20 : 26]], 1, y === -72 ? 0 : 0.38);
      armorBox(leg, 'A', 0, -46, 23, 2, 40, 1);

      const shin = group(leg, 0, -91, 0);
      shin.rotation.z = -k * 0.145;
      ball(shin, 'D', 0, 0, 0, 18, 21, 19);
      hub(shin, k * 17, 0, 0, 12, turn, false);
      ball(shin, 'A', 0, 0, 15, 17, 24, 11);
      ball(shin, 'B', 0, 1, 19, 14, 20, 10);
      shell(shin, 'B', 0, 0, 0, [[-99, 15], [-85, 14], [-66, 16], [-39, 22], [-23, 21], [-16, 18]], 1.12);
      for (const y of [-93, -27]) shell(shin, 'O', 0, y, 0, [[-2, y === -93 ? 16 : 22], [2, y === -93 ? 16 : 22]], 1.08);
      ball(shin, 'A', 0, -41, -13, 17, 25, 14);
      hub(shin, k * 15, -99, 0, 11, turn, false);

      const foot = group(shin, 0, -113, 8);
      foot.rotation.y = k * 0.25;
      armorBox(foot, 'D', 0, -9, 5, 37, 10, 61);
      armorBox(foot, 'A', 0, -5, 6, 38, 5, 62);
      ball(foot, 'B', 0, 0, 7, 19, 14, 31);
      for (let i = 0; i < 3; i++) armorBox(foot, i === 2 ? 'B' : 'A', 0, 10 - i * 4, 7 + i * 11, 33, 5, 9);
    }

    function stance(t) {
      const a = t * 2 * Math.PI;
      root.rotation.y = s.motion === 2 ? a : 0;
      root.position.y = s.motion === 1 ? 26 * (1 - Math.cos(a * 2)) : 0;
      head.rotation.y = 0.072 * Math.sin(a);
      arms.forEach((arm, i) => {
        arm.rotation.z = (i ? 1 : -1) * (0.148 + (s.motion === 0 && !i ? 2.16 * Math.pow(Math.sin(a / 2), 4) * (0.92 + 0.08 * Math.cos(5 * a)) : 0));
      });
      eyes.forEach((e, i) => { e.scale.y = s.face === 1 && !i ? 0.12 : s.face === 2 ? 1.19 : 1; });
    }
    stance(0);

    scene.add(new T.HemisphereLight(0xf0f5ff, 0xb8caff, 1.04));
    for (const [x, y, z, c, intensity] of [[-4, 6, 5, 0xfff3e8, 2.2], [4, 2, 3, 0xffefdd, 1.19], [2, 4, -4, 0x83caff, 3.8]]) {
      const l = new T.DirectionalLight(c, intensity);
      l.position.set(x, y, z);
      scene.add(l);
    }


    return {materials,root,head,arms,eyes,vents,elbows,crown,beltGem,bag,stance}
}
