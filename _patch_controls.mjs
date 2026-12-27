import fs from 'fs';
const p = 'src/engine/controls.ts';
let s = fs.readFileSync(p, 'utf8');

if (!s.includes('private seated = false;')) {
  s = s.replace(
    `  private enabled = false;
  private walkPhase = 0;
  private turnLean = 0;
  private lastYaw = WAREHOUSE_CONFIG.player.spawnYaw;
  private currentSpeed = 0;`,
    `  private enabled = false;
  private locked = false;
  private seated = false;
  private walkPhase = 0;
  private turnLean = 0;
  private lastYaw = WAREHOUSE_CONFIG.player.spawnYaw;
  private currentSpeed = 0;
  private footstepAccumulator = 0.35;
  public onFootstep: ((surface: 'concrete' | 'wood' | 'metal', sprint: boolean) => void) | null = null;`
  );
  console.log('fields ok');
} else console.log('fields already');

if (!s.includes('setSeated(')) {
  s = s.replace(
    `  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.keys.clear();
      this.velocity.set(0, 0, 0);
      this.isDragging = false;
    }
  }`,
    `  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.keys.clear();
      this.velocity.set(0, 0, 0);
      this.isDragging = false;
    }
  }

  setLocked(locked: boolean): void {
    this.locked = locked;
    if (locked) { this.keys.clear(); this.velocity.set(0, 0, 0); }
  }
  isLocked(): boolean { return this.locked; }

  setSeated(seated: boolean): void {
    this.seated = seated;
    if (seated) { this.keys.clear(); this.velocity.set(0, 0, 0); this.isDragging = false; }
  }
  isSeated(): boolean { return this.seated; }`
  );
  console.log('seated ok');
}

s = s.replace(
  `    if (this.enabled) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) this.moveInput.z += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) this.moveInput.z -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) this.moveInput.x += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) this.moveInput.x -= 1;
    }`,
  `    if (this.enabled && !this.locked && !this.seated) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) this.moveInput.z += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) this.moveInput.z -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) this.moveInput.x += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) this.moveInput.x -= 1;
    }`
);

s = s.replace(
  `    this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    this.walkPhase += this.currentSpeed * dt * (sprinting ? 1.55 : 1.1);
    this.turnLean = THREE.MathUtils.lerp(this.turnLean, (this.lastYaw - this.yaw) * 0.35, Math.min(1, dt * 8));
    this.lastYaw = this.yaw;
  }`,
  `    this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    const moving = this.currentSpeed > 0.2;
    if (moving) {
      this.walkPhase += this.currentSpeed * dt * (sprinting ? 1.55 : 1.1);
      this.footstepAccumulator += dt * (sprinting ? 1.95 : 1.25);
      if (this.footstepAccumulator >= 1) {
        this.footstepAccumulator = 0;
        const onMezzanine = this.position.y > 1.5;
        const inGarage = this.position.x < -5 && this.position.z > -1;
        const surface: 'concrete' | 'wood' | 'metal' = onMezzanine ? 'wood' : inGarage ? 'metal' : 'concrete';
        this.onFootstep?.(surface, sprinting);
      }
    } else {
      this.footstepAccumulator = 0.35;
    }
    this.turnLean = THREE.MathUtils.lerp(this.turnLean, (this.lastYaw - this.yaw) * 0.35, Math.min(1, dt * 8));
    this.lastYaw = this.yaw;
  }`
);

// Block E interaction when seated (scene manager handles stand separately via consumeStandPressed)
if (!s.includes('consumeStandPressed')) {
  s = s.replace(
    `  private handleKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
    this.onActivity();
    if (this.enabled) {
      this.keys.add(e.code);
      if (e.code === 'KeyE') {
        this.onInteractKey();
      }
    }
  };`,
    `  private standRequested = false;
  consumeStandPressed(): boolean { const v = this.standRequested; this.standRequested = false; return v; }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
    this.onActivity();
    if (this.enabled) {
      this.keys.add(e.code);
      if ((e.code === 'KeyE' || e.code === 'Escape') && this.seated) {
        this.standRequested = true;
        return;
      }
      if (e.code === 'KeyE' && !this.locked && !this.seated) {
        this.onInteractKey();
      }
    }
  };`
  );
  console.log('stand ok');
}

fs.writeFileSync(p, s);
console.log('done');
