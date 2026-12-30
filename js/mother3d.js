/**
 * 실시간 3D 어머니 보스 캐릭터 렌더러 (Three.js r147 / WebGL)
 * - 마우스 커서 추적 시선
 * - 페이즈(1~5) 및 기분(normal/ready/happy/angry/furious)에 따라
 *   안경 안광, 눈썹 각도, 볼륨 파마 헤어, 보스 왕관, 붉은 번개 오라 실시간 변화
 * - WebGL 불가 환경에서는 에러 없이 자동 폴백(window.__MOTHER_3D_STATUS__.enabled = false)
 */
window.UnivForge = window.UnivForge || {};

(function () {
  class Mother3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.enabled = false;
      this.disposed = false;
      this.phase = 1;
      this.mood = 'normal';
      this.pointerX = 0;
      this.pointerY = 0;
      this.clock = new THREE.Clock();
      this.elapsed = 0;
      this.angryShake = 0;
      this._init();
    }

    _init() {
      if (typeof THREE === 'undefined' || !this.canvas) {
        this._publish(false, 'THREE unavailable');
        return;
      }

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: true,
          alpha: true,
          powerPreference: 'default'
        });
      } catch (e) {
        this._publish(false, String(e.message || e));
        return;
      }

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
      this.camera.position.set(0, 0.28, 4.35);
      this.camera.lookAt(0, 0.12, 0);

      // 조명
      const hemi = new THREE.HemisphereLight(0xfff1d6, 0x3b1f2e, 0.85);
      this.scene.add(hemi);

      this.keyLight = new THREE.DirectionalLight(0xfff5e4, 1.15);
      this.keyLight.position.set(2.8, 3.8, 3.5);
      this.scene.add(this.keyLight);

      this.auraLight = new THREE.PointLight(0x34d399, 1.5, 10, 1.6);
      this.auraLight.position.set(0, 0.6, -1.5);
      this.scene.add(this.auraLight);

      this._buildCharacter();
      this.resize();
      this._bindEvents();
      this.enabled = true;
      this._publish(true);
      this._loop();
    }

    _publish(enabled, err) {
      window.__MOTHER_3D_STATUS__ = {
        enabled: !!enabled,
        renderer: enabled ? (this.renderer.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL1') : 'fallback-svg',
        phase: this.phase,
        mood: this.mood,
        error: err || null
      };
    }

    _buildCharacter() {
      this.root = new THREE.Group();
      this.scene.add(this.root);

      // 카디건 어깨/상반신
      this.coatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.1 });
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.05, 1.15, 24), this.coatMat);
      torso.position.set(0, -1.02, -0.08);
      torso.scale.set(1.18, 1, 0.72);
      this.root.add(torso);

      // 흰색 셔츠 칼라
      const collarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 10, 24), collarMat);
      collar.rotation.x = Math.PI / 2 - 0.18;
      collar.position.set(0, -0.52, 0.02);
      this.root.add(collar);

      // 진주 목걸이
      const pearlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.45, roughness: 0.2 });
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.24;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), pearlMat);
        p.position.set(Math.sin(a) * 0.36, -0.62 - Math.cos(a) * 0.08, Math.cos(a) * 0.34);
        this.root.add(p);
      }

      // 머리 그룹 (커서 추적 회전)
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 0.12, 0);
      this.root.add(this.headGroup);

      // 목
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5c8a2, roughness: 0.65, metalness: 0.03 });
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.42, 16), skinMat);
      neck.position.set(0, -0.56, 0);
      this.headGroup.add(neck);

      // 두상
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 24), skinMat);
      head.scale.set(0.96, 1.06, 0.92);
      this.headGroup.add(head);

      // 귀
      const earGeo = new THREE.SphereGeometry(0.14, 12, 12);
      [-0.63, 0.63].forEach((ex) => {
        const ear = new THREE.Mesh(earGeo, skinMat);
        ear.position.set(ex, -0.02, -0.02);
        ear.scale.set(0.65, 1, 0.8);
        this.headGroup.add(ear);
      });

      // 볼 홍조
      this.blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.28 });
      [-0.36, 0.36].forEach((bx) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), this.blushMat);
        b.position.set(bx, -0.1, 0.56);
        b.scale.set(1.2, 0.65, 0.35);
        this.headGroup.add(b);
      });

      // 볼륨 파마 헤어 클러스터
      this.hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2319, roughness: 0.82, metalness: 0.08 });
      const curls = [
        [0, 0.64, -0.04, 0.36],
        [-0.34, 0.58, -0.05, 0.33],
        [0.34, 0.58, -0.05, 0.33],
        [-0.58, 0.34, -0.08, 0.32],
        [0.58, 0.34, -0.08, 0.32],
        [-0.66, 0.04, -0.14, 0.30],
        [0.66, 0.04, -0.14, 0.30],
        [-0.58, -0.22, -0.22, 0.26],
        [0.58, -0.22, -0.22, 0.26],
        [0, 0.42, -0.34, 0.52],
        [-0.28, 0.14, -0.44, 0.42],
        [0.28, 0.14, -0.44, 0.42],
        [-0.22, 0.54, 0.24, 0.22],
        [0.22, 0.54, 0.24, 0.22],
        [0, 0.58, 0.28, 0.2]
      ];
      curls.forEach(([x, y, z, r]) => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), this.hairMat);
        c.position.set(x, y, z);
        this.headGroup.add(c);
      });

      // 눈썹 (기분별 각도 조절)
      const browMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
      this.browL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.06), browMat);
      this.browL.position.set(-0.24, 0.24, 0.62);
      this.headGroup.add(this.browL);

      this.browR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.06), browMat);
      this.browR.position.set(0.24, 0.24, 0.62);
      this.headGroup.add(this.browR);

      // 3D 직사각 안경 프레임 + 렌즈 (안광 효과!)
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.72, roughness: 0.25 });
      this.lensMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        metalness: 0.92,
        roughness: 0.08,
        transparent: true,
        opacity: 0.42,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.08
      });
      [-0.24, 0.24].forEach((gx) => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.04), this.lensMat);
        lens.position.set(gx, 0.06, 0.63);
        this.headGroup.add(lens);

        const top = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.06), frameMat);
        top.position.set(gx, 0.175, 0.64);
        this.headGroup.add(top);

        const bot = top.clone();
        bot.position.y = -0.055;
        this.headGroup.add(bot);

        const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.06), frameMat);
        sideL.position.set(gx - 0.16, 0.06, 0.64);
        this.headGroup.add(sideL);

        const sideR = sideL.clone();
        sideR.position.x = gx + 0.16;
        this.headGroup.add(sideR);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 0.06), frameMat);
      bridge.position.set(0, 0.09, 0.65);
      this.headGroup.add(bridge);

      // 눈동자 (분노/Phase 5 시 붉은 안광)
      this.eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      [-0.24, 0.24].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), this.eyeMat);
        eye.position.set(ex, 0.06, 0.60);
        this.headGroup.add(eye);
      });

      // 코
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.17, 10), skinMat);
      nose.rotation.x = Math.PI / 2 - 0.25;
      nose.position.set(0, -0.06, 0.66);
      this.headGroup.add(nose);

      // 입 (기분에 따라 회전/스케일 변화)
      this.mouthMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 });
      this.mouth = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 18, Math.PI), this.mouthMat);
      this.mouth.position.set(0, -0.26, 0.58);
      this.mouth.rotation.z = Math.PI;
      this.headGroup.add(this.mouth);

      // Phase 4~5 부유 3D 보스 왕관
      this.crown = new THREE.Group();
      this.crown.position.set(0, 1.05, 0);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd54a,
        metalness: 0.96,
        roughness: 0.14,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 0.35
      });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 10, 24), goldMat);
      band.rotation.x = Math.PI / 2;
      this.crown.add(band);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 6), goldMat);
        sp.position.set(Math.cos(a) * 0.32, 0.15, Math.sin(a) * 0.32);
        this.crown.add(sp);
      }
      this.crown.visible = false;
      this.headGroup.add(this.crown);

      // 배경 보스 오라 링
      this.auraRingMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.38,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.auraRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 8, 48), this.auraRingMat);
      this.auraRing.position.set(0, 0.1, -0.8);
      this.scene.add(this.auraRing);
    }

    setState(phaseId, mood = 'normal') {
      const prevMood = this.mood;
      this.phase = Math.max(1, Math.min(5, phaseId || 1));
      this.mood = mood || 'normal';

      if ((this.mood === 'angry' || this.mood === 'furious') && prevMood !== this.mood) {
        this.angryShake = 0.6;
      }

      const phaseColors = [0x34d399, 0xfbbf24, 0xfb923c, 0xf87171, 0xe11d48];
      const coatColors = [0x334155, 0x3730a3, 0x7c2d12, 0x7f1d1d, 0x4c0519];
      const hairColors = [0x3b2319, 0x2f1c14, 0x251416, 0x1f1120, 0x140a18];
      const col = phaseColors[this.phase - 1];

      if (this.auraLight) this.auraLight.color.setHex(col);
      if (this.auraRingMat) this.auraRingMat.color.setHex(col);
      if (this.coatMat) this.coatMat.color.setHex(coatColors[this.phase - 1]);
      if (this.hairMat) this.hairMat.color.setHex(hairColors[this.phase - 1]);
      if (this.crown) this.crown.visible = this.phase >= 4;

      const isAngry = this.mood === 'angry' || this.mood === 'furious' || this.phase >= 4;
      const isHappy = this.mood === 'happy' || this.mood === 'clear' || this.mood === 'ready';

      if (this.lensMat) {
        if (this.phase >= 3 || this.mood === 'angry' || this.mood === 'furious') {
          this.lensMat.opacity = 0.88;
          this.lensMat.emissive.setHex(this.phase >= 5 ? 0xfb7185 : 0xffffff);
          this.lensMat.emissiveIntensity = this.mood === 'furious' ? 0.95 : 0.68;
        } else {
          this.lensMat.opacity = 0.36;
          this.lensMat.emissiveIntensity = 0.08;
        }
      }
      if (this.eyeMat) {
        this.eyeMat.color.setHex(this.phase >= 5 || this.mood === 'furious' ? 0xef4444 : 0x0f172a);
      }
      if (this.browL && this.browR) {
        if (isHappy && !isAngry) {
          this.browL.rotation.z = 0.14;
          this.browR.rotation.z = -0.14;
          this.browL.position.y = 0.27;
          this.browR.position.y = 0.27;
        } else if (isAngry) {
          this.browL.rotation.z = -0.34;
          this.browR.rotation.z = 0.34;
          this.browL.position.y = 0.22;
          this.browR.position.y = 0.22;
        } else {
          this.browL.rotation.z = 0.02;
          this.browR.rotation.z = -0.02;
          this.browL.position.y = 0.25;
          this.browR.position.y = 0.25;
        }
      }
      if (this.mouth) {
        if (isHappy) {
          this.mouth.rotation.z = Math.PI;
          this.mouth.position.y = -0.24;
          this.mouth.scale.set(1.15, 1.1, 1);
        } else if (isAngry) {
          this.mouth.rotation.z = 0;
          this.mouth.position.y = -0.32;
          this.mouth.scale.set(1.0, 0.9, 1);
        } else {
          this.mouth.rotation.z = Math.PI;
          this.mouth.position.y = -0.28;
          this.mouth.scale.set(0.85, 0.45, 1);
        }
      }
      if (this.blushMat) {
        this.blushMat.opacity = isAngry ? 0.58 : 0.28;
      }

      this._publish(this.enabled);
    }

    _bindEvents() {
      window.addEventListener('pointermove', (e) => {
        this.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        this.pointerY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      });
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      if (!this.renderer || !this.canvas) return;
      const w = Math.max(120, this.canvas.clientWidth || 168);
      const h = Math.max(110, this.canvas.clientHeight || 148);
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    _loop() {
      if (this.disposed) return;
      requestAnimationFrame(() => this._loop());

      const dt = Math.min(0.05, this.clock.getDelta());
      this.elapsed += dt;

      // 마우스 시선 추적
      const targetY = this.pointerX * 0.36;
      const targetX = this.pointerY * 0.16;
      this.headGroup.rotation.y += (targetY - this.headGroup.rotation.y) * Math.min(1, dt * 6);
      this.headGroup.rotation.x += (targetX - this.headGroup.rotation.x) * Math.min(1, dt * 6);

      // 호흡 & 행복 끄덕임 / 분노 떨림
      let nod = Math.sin(this.elapsed * 2.2) * 0.035;
      if (this.mood === 'happy' || this.mood === 'clear') {
        nod = Math.sin(this.elapsed * 6.0) * 0.08;
      }
      this.root.position.y = nod;

      if (this.angryShake > 0) {
        this.angryShake = Math.max(0, this.angryShake - dt);
        this.root.position.x = (Math.random() - 0.5) * 0.12;
      } else {
        this.root.position.x = 0;
      }

      if (this.crown && this.crown.visible) {
        this.crown.rotation.y += dt * 1.1;
        this.crown.position.y = 1.05 + Math.sin(this.elapsed * 2.6) * 0.05;
      }

      this.auraRing.rotation.z += dt * (this.phase >= 4 ? 0.9 : 0.3);
      const pulse = 1 + Math.sin(this.elapsed * (this.phase >= 4 ? 4.5 : 2.0)) * 0.04;
      this.auraRing.scale.set(pulse, pulse, 1);

      this.renderer.render(this.scene, this.camera);
    }
  }

  window.UnivForge.Mother3D = Mother3D;
})();
