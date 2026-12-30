/**
 * High-Craft Three.js 3D Chibi Bride & Groom Wind-Up Music Box
 * - Procedural HD CanvasTextures for expressive Pixar/Chibi faces (eyes, lashes, blush, brows, smile),
 *   champagne-gold embroidered bridal lace gown, and Baroque embossed gold pedestal
 * - Procedural warm ballroom Environment Map (PMREM) for authentic metallic gold & satin reflections
 * - Authentic wind-up key rotation + 360° celebratory waltz + drag-to-orbit inspection
 */
(function () {
  "use strict";

  function initWeddingMusicBox3D(container) {
    if (!container || typeof window.THREE === "undefined") {
      return null;
    }

    const THREE = window.THREE;

    const isMobile = window.innerWidth < 768;
    const scene = new THREE.Scene();
    const width = container.clientWidth || (isMobile ? 300 : 440);
    const height = container.clientHeight || (isMobile ? 250 : 460);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    camera.position.set(0, 1.78, isMobile ? 6.1 : 5.85);
    camera.lookAt(0, 0.94, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isMobile;
    if (!isMobile) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    container.innerHTML = "";
    renderer.domElement.className = "musicbox-webgl-canvas";
    container.appendChild(renderer.domElement);

    // ================= PROCEDURAL WARM BALLROOM ENVIRONMENT MAP (IBL) =================
    // Gives realistic metallic sheen on antique gold, pearl tiara & satin fabric
    (function buildWarmEnvMap() {
      const envCanvas = document.createElement("canvas");
      envCanvas.width = 512;
      envCanvas.height = 256;
      const ctx = envCanvas.getContext("2d");

      const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
      bgGrad.addColorStop(0, "#fff4d6");
      bgGrad.addColorStop(0.35, "#d8a86a");
      bgGrad.addColorStop(0.65, "#6b151e");
      bgGrad.addColorStop(1, "#2a0508");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 512, 256);

      // Warm chandelier softboxes
      [
        [130, 62, 58],
        [256, 48, 72],
        [390, 66, 54],
      ].forEach(([cx, cy, r]) => {
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        g.addColorStop(0, "rgba(255, 250, 232, 0.95)");
        g.addColorStop(1, "rgba(255, 224, 158, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });

      const envTex = new THREE.CanvasTexture(envCanvas);
      envTex.mapping = THREE.EquirectangularReflectionMapping;
      envTex.colorSpace = THREE.SRGBColorSpace;
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromEquirectangular(envTex).texture;
      envTex.dispose();
      pmrem.dispose();
    })();

    // ================= PROCEDURAL HD TEXTURE GENERATORS =================
    function createChibiFaceTexture(isBride) {
      const c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      const ctx = c.getContext("2d");

      // Warm porcelain chibi skin base
      ctx.fillStyle = "#fce0cc";
      ctx.fillRect(0, 0, 1024, 512);

      // Subtle warm peach gradient on face center (u=0.5 -> x=512 on Three.js SphereGeometry with rotation.y = -PI/2)
      const cx = 512;
      const cy = 268;
      const faceGlow = ctx.createRadialGradient(cx, cy - 10, 20, cx, cy, 220);
      faceGlow.addColorStop(0, "#ffeade");
      faceGlow.addColorStop(1, "#f7d0b6");
      ctx.fillStyle = faceGlow;
      ctx.fillRect(0, 0, 1024, 512);

      // Soft rosy cheeks
      [-104, 104].forEach((ox) => {
        const blush = ctx.createRadialGradient(cx + ox, cy + 44, 6, cx + ox, cy + 44, 48);
        blush.addColorStop(0, isBride ? "rgba(245, 138, 156, 0.62)" : "rgba(240, 145, 150, 0.45)");
        blush.addColorStop(1, "rgba(245, 138, 156, 0)");
        ctx.fillStyle = blush;
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + 44, 50, 30, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Expressive Pixar/Chibi Eyes
      [-68, 68].forEach((ox) => {
        const ex = cx + ox;
        const ey = cy - 8;

        // Soft upper eyelid shadow
        ctx.fillStyle = "rgba(184, 120, 96, 0.22)";
        ctx.beginPath();
        ctx.ellipse(ex, ey - 8, 34, 32, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp white sclera
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(ex, ey, 30, 33, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm deep-chestnut iris gradient
        const irisG = ctx.createRadialGradient(ex, ey + 6, 4, ex, ey, 26);
        irisG.addColorStop(0, "#5c331c");
        irisG.addColorStop(0.55, "#2b140c");
        irisG.addColorStop(1, "#140805");
        ctx.fillStyle = irisG;
        ctx.beginPath();
        ctx.ellipse(ex, ey + 1, 23, 27, 0, 0, Math.PI * 2);
        ctx.fill();

        // Deep pupil
        ctx.fillStyle = "#0e0604";
        ctx.beginPath();
        ctx.ellipse(ex, ey + 1, 12, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm lower iris amber bounce light
        const amber = ctx.createRadialGradient(ex, ey + 16, 2, ex, ey + 16, 14);
        amber.addColorStop(0, "rgba(214, 142, 78, 0.65)");
        amber.addColorStop(1, "rgba(214, 142, 78, 0)");
        ctx.fillStyle = amber;
        ctx.beginPath();
        ctx.ellipse(ex, ey + 14, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Glossy double catchlights
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(ex + 9, ey - 10, 7.5, 8.5, -0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(ex - 9, ey + 10, 3.8, 0, Math.PI * 2);
        ctx.fill();

        // Upper lash line
        ctx.strokeStyle = "#24110b";
        ctx.lineWidth = isBride ? 7.5 : 5.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex, ey + 2, 31, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();

        // Bride delicate winged eyelashes
        if (isBride) {
          const dir = ox < 0 ? -1 : 1;
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(ex + dir * 28, ey - 10);
          ctx.quadraticCurveTo(ex + dir * 38, ey - 14, ex + dir * 42, ey - 22);
          ctx.stroke();
        }

        // Expressive arched eyebrows
        ctx.strokeStyle = "#482a1c";
        ctx.lineWidth = isBride ? 5.5 : 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex - 26, ey - 48);
        ctx.quadraticCurveTo(ex, ey - 60, ex + 26, ey - 47);
        ctx.stroke();
      });

      // Sweet chibi smile
      ctx.strokeStyle = isBride ? "#d16877" : "#bd6b68";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 58);
      ctx.quadraticCurveTo(cx, cy + 76, cx + 22, cy + 58);
      ctx.stroke();

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function createBridalLaceTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");

      // Ivory pearl satin gradient
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#fffdf8");
      g.addColorStop(0.75, "#faf3e6");
      g.addColorStop(1, "#f2e5cf");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);

      // Subtle vertical satin fold shading
      for (let i = 0; i < 16; i++) {
        const x = (i / 16) * 512;
        const fg = ctx.createLinearGradient(x, 0, x + 32, 0);
        fg.addColorStop(0, "rgba(205, 185, 155, 0)");
        fg.addColorStop(0.5, "rgba(205, 185, 155, 0.16)");
        fg.addColorStop(1, "rgba(205, 185, 155, 0)");
        ctx.fillStyle = fg;
        ctx.fillRect(x, 0, 32, 512);
      }

      // Champagne-gold floral hem embroidery (bottom band)
      ctx.strokeStyle = "#cfa861";
      ctx.fillStyle = "#e6ca8f";
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 12; i++) {
        const cx = (i + 0.5) * (512 / 12);
        const cy = 472;
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy - 18, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx - 18, cy + 8);
        ctx.quadraticCurveTo(cx, cy - 10, cx + 18, cy + 8);
        ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      return tex;
    }

    function createGoldFiligreeTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      const ctx = c.getContext("2d");

      const g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, "#f5d78c");
      g.addColorStop(0.5, "#d8ac54");
      g.addColorStop(1, "#a67928");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 128);

      // Baroque scroll filigree arches
      ctx.strokeStyle = "#fff1c7";
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const x = (i + 0.5) * 64;
        ctx.beginPath();
        ctx.arc(x, 64, 22, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffe8a3";
        ctx.beginPath();
        ctx.arc(x, 64, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      return tex;
    }

    // ================= STUDIO + BALLROOM LIGHTING =================
    const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x5c141c, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ea, 1.75);
    keyLight.position.set(2.8, 5.2, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const frontFill = new THREE.DirectionalLight(0xfff9f0, 1.05);
    frontFill.position.set(-1.5, 2.2, 5.2);
    scene.add(frontFill);

    const rimLight = new THREE.PointLight(0xffd78c, 2.6, 14);
    rimLight.position.set(-2.5, 3.4, -2.5);
    scene.add(rimLight);

    // ================= MATERIALS =================
    const filigreeTex = createGoldFiligreeTexture();
    const bridalLaceTex = createBridalLaceTexture();
    const groomFaceTex = createChibiFaceTexture(false);
    const brideFaceTex = createChibiFaceTexture(true);

    const matGold = new THREE.MeshStandardMaterial({
      color: 0xf4d282,
      metalness: 0.85,
      roughness: 0.2,
    });

    const matGoldFiligree = new THREE.MeshStandardMaterial({
      map: filigreeTex,
      metalness: 0.82,
      roughness: 0.25,
    });

    const matGoldDark = new THREE.MeshStandardMaterial({
      color: 0xc49540,
      metalness: 0.82,
      roughness: 0.28,
    });

    const matVelvet = new THREE.MeshStandardMaterial({
      color: 0x6f0b14,
      metalness: 0.05,
      roughness: 0.88,
    });

    const matSkin = new THREE.MeshPhysicalMaterial({
      color: 0xfce0cc,
      roughness: 0.44,
      clearcoat: 0.14,
      clearcoatRoughness: 0.55,
    });

    const matHair = new THREE.MeshPhysicalMaterial({
      color: 0x4b2c1d,
      roughness: 0.42,
      metalness: 0.05,
      sheen: 0.45,
      sheenColor: new THREE.Color(0x8c5c3e),
    });

    const matTux = new THREE.MeshPhysicalMaterial({
      color: 0x22232c,
      roughness: 0.55,
      sheen: 0.35,
      sheenColor: new THREE.Color(0x464857),
    });

    const matTuxLapel = new THREE.MeshStandardMaterial({
      color: 0x131319,
      roughness: 0.18,
      metalness: 0.38,
    });

    const matShirt = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32 });

    const matSatinGown = new THREE.MeshPhysicalMaterial({
      map: bridalLaceTex,
      roughness: 0.25,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xffe9c2),
    });

    const matSatinPlain = new THREE.MeshPhysicalMaterial({
      color: 0xfffaf0,
      roughness: 0.24,
      sheen: 0.8,
      sheenColor: new THREE.Color(0xffe9c2),
    });

    const matVeil = new THREE.MeshPhysicalMaterial({
      color: 0xfffdf8,
      roughness: 0.28,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });

    const matPearl = new THREE.MeshPhysicalMaterial({
      color: 0xfffdf7,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 1.0,
    });

    const matRoseRed = new THREE.MeshStandardMaterial({ color: 0xd62e49, roughness: 0.4 });
    const matRosePink = new THREE.MeshStandardMaterial({ color: 0xf6a6b8, roughness: 0.4 });
    const matLeaf = new THREE.MeshStandardMaterial({ color: 0x42784e, roughness: 0.55 });
    const matSparkleGlow = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });

    // ================= ROOT GROUP =================
    const rootGroup = new THREE.Group();
    rootGroup.position.y = -0.34;
    scene.add(rootGroup);

    // ================= 1. BAROQUE GOLD MUSIC BOX PEDESTAL =================
    const baseGroup = new THREE.Group();
    rootGroup.add(baseGroup);

    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.52, 0.54, 64),
      matGoldFiligree
    );
    drum.position.y = 0.27;
    drum.castShadow = true;
    drum.receiveShadow = true;
    baseGroup.add(drum);

    const lowerRim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.075, 20, 64), matGoldDark);
    lowerRim.rotation.x = Math.PI / 2;
    lowerRim.position.y = 0.04;
    baseGroup.add(lowerRim);

    const upperRim = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.055, 20, 64), matGold);
    upperRim.rotation.x = Math.PI / 2;
    upperRim.position.y = 0.54;
    baseGroup.add(upperRim);

    const beadGeo = new THREE.SphereGeometry(0.036, 12, 12);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const bTop = new THREE.Mesh(beadGeo, matGold);
      bTop.position.set(Math.cos(a) * 1.46, 0.46, Math.sin(a) * 1.46);
      baseGroup.add(bTop);

      const bBot = new THREE.Mesh(beadGeo, matGoldDark);
      bBot.position.set(Math.cos(a) * 1.51, 0.11, Math.sin(a) * 1.51);
      baseGroup.add(bBot);
    }

    const velvetPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.34, 0.06, 48),
      matVelvet
    );
    velvetPad.position.y = 0.56;
    velvetPad.receiveShadow = true;
    baseGroup.add(velvetPad);

    // ================= 2. 3D WIND-UP KEY =================
    const windKeyGroup = new THREE.Group();
    windKeyGroup.position.set(1.46, 0.27, 0);
    baseGroup.add(windKeyGroup);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.52, 20), matGold);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.22;
    windKeyGroup.add(shaft);

    const collar = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), matGoldDark);
    collar.position.x = 0.46;
    windKeyGroup.add(collar);

    [-0.16, 0.16].forEach((by) => {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.046, 16, 36), matGold);
      bow.position.set(0.62, by, 0);
      windKeyGroup.add(bow);
    });

    // ================= 3. ROTATING TURNTABLE (GROOM + BRIDE) =================
    const turntable = new THREE.Group();
    turntable.position.y = 0.59;
    rootGroup.add(turntable);

    function createTexturedChibiHead(isBride) {
      const head = new THREE.Group();

      // Textured porcelain chibi skull (rotated so u=0.5 faces +Z)
      const faceMat = new THREE.MeshPhysicalMaterial({
        map: isBride ? brideFaceTex : groomFaceTex,
        roughness: 0.36,
        clearcoat: 0.2,
        clearcoatRoughness: 0.45,
      });
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.365, 48, 48), faceMat);
      skull.rotation.y = -Math.PI / 2;
      skull.scale.set(0.95, 0.96, 1.03);
      skull.castShadow = true;
      head.add(skull);

      // Cute ears + bridal pearl earrings
      [-0.35, 0.35].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), matSkin);
        ear.position.set(ex, -0.025, -0.02);
        ear.scale.set(0.75, 1.0, 0.7);
        head.add(ear);

        if (isBride) {
          const pearlDrop = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), matPearl);
          pearlDrop.position.set(ex * 1.02, -0.095, 0.01);
          head.add(pearlDrop);
        }
      });

      // Tiny cute nose bump
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 12), matSkin);
      nose.position.set(0, -0.055, 0.355);
      head.add(nose);

      // Sculpted Hair Crown + Back Volume
      const hairCrown = new THREE.Mesh(
        new THREE.SphereGeometry(0.388, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.54),
        matHair
      );
      hairCrown.position.set(0, 0.048, -0.065);
      hairCrown.rotation.x = -0.36;
      hairCrown.castShadow = true;
      head.add(hairCrown);

      const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.355, 28, 28), matHair);
      hairBack.position.set(0, -0.03, -0.105);
      hairBack.scale.set(1.02, 0.94, 0.86);
      head.add(hairBack);

      if (isBride) {
        // Bride parted romantic bangs
        const bangL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), matHair);
        bangL.position.set(-0.155, 0.225, 0.225);
        bangL.scale.set(1.32, 0.52, 0.72);
        bangL.rotation.z = 0.24;
        head.add(bangL);

        const bangR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 20), matHair);
        bangR.position.set(0.17, 0.215, 0.215);
        bangR.scale.set(1.16, 0.5, 0.7);
        bangR.rotation.z = -0.3;
        head.add(bangR);

        // Framing side locks
        [-0.315, 0.315].forEach((sx) => {
          const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.19, 8, 14), matHair);
          lock.position.set(sx, -0.02, 0.1);
          lock.rotation.z = sx < 0 ? 0.18 : -0.18;
          head.add(lock);
        });

        // Braided Chignon Bun
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 24), matHair);
        bun.position.set(0, -0.08, -0.385);
        bun.scale.set(1.14, 0.96, 0.88);
        head.add(bun);

        // Gold Pearl Tiara
        const tiaraBand = new THREE.Mesh(
          new THREE.TorusGeometry(0.245, 0.018, 12, 36, Math.PI),
          matGold
        );
        tiaraBand.position.set(0, 0.295, 0.105);
        tiaraBand.rotation.x = -0.34;
        head.add(tiaraBand);

        for (let i = -2; i <= 2; i++) {
          const pearl = new THREE.Mesh(
            new THREE.SphereGeometry(i === 0 ? 0.034 : 0.023, 12, 12),
            matPearl
          );
          pearl.position.set(i * 0.074, 0.395 - Math.abs(i) * 0.028, 0.195 - Math.abs(i) * 0.032);
          head.add(pearl);
        }

        // Translucent Bridal Veil
        const veil = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.66, 1.18, 32, 1, true, Math.PI * 0.62, Math.PI * 0.76),
          matVeil
        );
        veil.position.set(0, -0.32, -0.24);
        veil.rotation.x = 0.2;
        head.add(veil);
      } else {
        // Groom layered swept-back quiff
        const q1 = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 22), matHair);
        q1.position.set(-0.08, 0.29, 0.18);
        q1.scale.set(1.3, 0.6, 0.85);
        q1.rotation.z = 0.16;
        head.add(q1);

        const q2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), matHair);
        q2.position.set(0.175, 0.25, 0.15);
        q2.scale.set(1.06, 0.55, 0.8);
        q2.rotation.z = -0.24;
        head.add(q2);
      }

      return head;
    }

    // ---- GROOM FIGURINE (Left) ----
    const groom = new THREE.Group();
    groom.position.set(-0.47, 0, 0.04);
    groom.rotation.y = 0.2;
    turntable.add(groom);

    [-0.1, 0.1].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.075, 0.48, 18), matTux);
      leg.position.set(lx, 0.26, 0);
      leg.castShadow = true;
      groom.add(leg);

      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 16), matTuxLapel);
      shoe.scale.set(0.95, 0.55, 1.48);
      shoe.position.set(lx, 0.045, 0.045);
      groom.add(shoe);
    });

    const groomTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.58, 28), matTux);
    groomTorso.position.y = 0.78;
    groomTorso.castShadow = true;
    groom.add(groomTorso);

    const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.28, 3), matShirt);
    shirtV.rotation.x = Math.PI;
    shirtV.position.set(0, 0.94, 0.2);
    groom.add(shirtV);

    [-0.075, 0.075].forEach((sx) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.03), matTuxLapel);
      lapel.position.set(sx, 0.92, 0.21);
      lapel.rotation.z = sx < 0 ? 0.28 : -0.28;
      groom.add(lapel);
    });

    // Gold tuxedo buttons
    [0.74, 0.64].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), matGold);
      btn.position.set(0, by, 0.245);
      groom.add(btn);
    });

    // Bow tie
    const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), matTuxLapel);
    bowCenter.position.set(0, 1.05, 0.225);
    groom.add(bowCenter);
    [-0.048, 0.048].forEach((bx) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.088, 12), matTuxLapel);
      wing.rotation.z = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
      wing.position.set(bx, 1.05, 0.22);
      groom.add(wing);
    });

    // Crimson rose boutonniere
    const bout = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), matRoseRed);
    bout.position.set(0.115, 0.93, 0.22);
    groom.add(bout);

    // Groom Arms
    const gArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.3, 8, 16), matTux);
    gArmL.position.set(-0.27, 0.79, 0);
    gArmL.rotation.z = 0.22;
    groom.add(gArmL);

    const gHandL = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), matSkin);
    gHandL.position.set(-0.32, 0.62, 0.02);
    groom.add(gHandL);

    const gArmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.3, 8, 16), matTux);
    gArmR.position.set(0.28, 0.79, 0.05);
    gArmR.rotation.z = -0.36;
    groom.add(gArmR);

    const gHandR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), matSkin);
    gHandR.position.set(0.37, 0.64, 0.08);
    groom.add(gHandR);

    const groomHead = createTexturedChibiHead(false);
    groomHead.position.set(0, 1.4, 0);
    groomHead.rotation.y = 0.14;
    groom.add(groomHead);

    // ---- BRIDE FIGURINE (Right) ----
    const bride = new THREE.Group();
    bride.position.set(0.47, 0, 0.04);
    bride.rotation.y = -0.2;
    turntable.add(bride);

    const gownPoints = [
      new THREE.Vector2(0.0, 0.02),
      new THREE.Vector2(0.58, 0.02),
      new THREE.Vector2(0.54, 0.16),
      new THREE.Vector2(0.44, 0.42),
      new THREE.Vector2(0.29, 0.68),
      new THREE.Vector2(0.185, 0.84),
      new THREE.Vector2(0.225, 1.01),
      new THREE.Vector2(0.155, 1.08),
    ];
    const gown = new THREE.Mesh(new THREE.LatheGeometry(gownPoints, 56), matSatinGown);
    gown.castShadow = true;
    gown.receiveShadow = true;
    bride.add(gown);

    const offShoulder = new THREE.Mesh(
      new THREE.TorusGeometry(0.225, 0.042, 14, 36),
      matSatinPlain
    );
    offShoulder.rotation.x = Math.PI / 2;
    offShoulder.position.y = 1.0;
    bride.add(offShoulder);

    const waistSash = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.024, 12, 36), matGold);
    waistSash.rotation.x = Math.PI / 2;
    waistSash.position.y = 0.84;
    bride.add(waistSash);

    const bArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.28, 8, 14), matSkin);
    bArmL.position.set(-0.24, 0.8, 0.06);
    bArmL.rotation.z = 0.36;
    bride.add(bArmL);

    const bArmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.26, 8, 14), matSkin);
    bArmR.position.set(0.21, 0.81, 0.12);
    bArmR.rotation.z = -0.35;
    bArmR.rotation.x = -0.4;
    bride.add(bArmR);

    // 3D Rose Bouquet
    const bouquet = new THREE.Group();
    bouquet.position.set(0.02, 0.78, 0.28);
    bride.add(bouquet);

    [
      [0, 0.04, 0, matRoseRed],
      [-0.072, 0.01, 0.03, matRosePink],
      [0.072, 0.01, 0.03, matRosePink],
      [0, -0.04, 0.05, matShirt],
      [-0.052, 0.06, -0.02, matShirt],
      [0.052, 0.06, -0.02, matRoseRed],
    ].forEach(([bx, by, bz, m]) => {
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), m);
      bud.position.set(bx, by, bz);
      bouquet.add(bud);
    });
    const leafWrap = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.12, 12), matLeaf);
    leafWrap.rotation.x = Math.PI;
    leafWrap.position.y = -0.05;
    bouquet.add(leafWrap);

    const brideHead = createTexturedChibiHead(true);
    brideHead.position.set(0, 1.36, 0);
    brideHead.rotation.y = -0.14;
    bride.add(brideHead);

    // ================= 4. FLOATING GLOWING 3D SPARKLES =================
    const sparkleGeo = new THREE.OctahedronGeometry(0.03, 0);
    const sparkles = [];
    const sparkleCount = isMobile ? 14 : 30;
    for (let i = 0; i < sparkleCount; i++) {
      const sp = new THREE.Mesh(sparkleGeo, matSparkleGlow);
      const radius = 1.2 + Math.random() * 0.95;
      const angle = Math.random() * Math.PI * 2;
      const y = Math.random() * 2.5;
      sp.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      sp.userData = { radius, angle, speed: 0.25 + Math.random() * 0.45, ySpeed: 0.12 + Math.random() * 0.2 };
      rootGroup.add(sp);
      sparkles.push(sp);
    }

    // ================= 5. ORBIT DRAG & WIND-UP ANIMATION =================
    let windProgress = 0;
    let isCelebrating = false;
    let celebrateStart = 0;
    let userYawOffset = 0;
    let isDragging = false;
    let lastDragX = 0;
    let active = true;

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointerdown", (e) => {
      isDragging = true;
      lastDragX = e.clientX;
      renderer.domElement.style.cursor = "grabbing";
    });
    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastDragX;
      lastDragX = e.clientX;
      userYawOffset += dx * 0.012;
    });
    window.addEventListener("pointerup", () => {
      isDragging = false;
      renderer.domElement.style.cursor = "grab";
    });

    function handleResize() {
      if (!active) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    function animate() {
      if (!active) return;
      requestAnimationFrame(animate);

      const t = clock.getElapsedTime();
      rootGroup.position.y = -0.34 + Math.sin(t * 1.4) * 0.028;

      // 3D Wind-Up Key turns smoothly while winding
      windKeyGroup.rotation.x = windProgress * Math.PI * 10 + (isCelebrating ? t * 3.2 : 0);

      if (isCelebrating) {
        const ct = Math.min(1, (performance.now() - celebrateStart) / 1150);
        const eased = 1 - Math.pow(1 - ct, 3);
        turntable.rotation.y = userYawOffset + windProgress * Math.PI * 2 + eased * Math.PI * 2;
        groomHead.rotation.z = -Math.sin(ct * Math.PI) * 0.14;
        brideHead.rotation.z = Math.sin(ct * Math.PI) * 0.14;
        rootGroup.scale.setScalar(1 + eased * 0.12);
      } else {
        const idleSpin = t * 0.18;
        turntable.rotation.y = userYawOffset + idleSpin + windProgress * Math.PI * 2;
        groomHead.rotation.z = Math.sin(t * 1.5) * 0.032;
        brideHead.rotation.z = -Math.sin(t * 1.5) * 0.032;
      }

      const sparkMult = 1 + windProgress * 4.5;
      sparkles.forEach((sp) => {
        sp.userData.angle += 0.008 * sp.userData.speed * sparkMult;
        sp.position.y += 0.006 * sp.userData.ySpeed * sparkMult;
        if (sp.position.y > 2.65) sp.position.y = 0.12;
        sp.position.x = Math.cos(sp.userData.angle) * sp.userData.radius;
        sp.position.z = Math.sin(sp.userData.angle) * sp.userData.radius;
        sp.rotation.y += 0.04;
      });

      renderer.render(scene, camera);
    }
    animate();

    return {
      setProgress(p) {
        windProgress = Math.max(0, Math.min(1, p));
      },
      celebrate() {
        isCelebrating = true;
        celebrateStart = performance.now();
      },
      pause() {
        active = false;
      },
      dispose() {
        active = false;
        window.removeEventListener("resize", handleResize);
        groomFaceTex.dispose();
        brideFaceTex.dispose();
        bridalLaceTex.dispose();
        filigreeTex.dispose();
        renderer.dispose();
      },
    };
  }

  window.initWeddingMusicBox3D = initWeddingMusicBox3D;
})();
