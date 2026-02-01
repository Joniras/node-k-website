import { Component, ViewChild, ElementRef, AfterViewInit, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Circle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  originalX: number;
  originalY: number;
  group: 'blue' | 'orange';
  radius: number;
}

interface Connection {
  from: Circle;
  to: Circle;
  opacity: number;
  targetOpacity: number;
}

@Component({
  selector: 'app-svg',
  imports: [CommonModule],
  templateUrl: './svg.html',
  styleUrl: './svg.scss',
})
export class Svg implements AfterViewInit {
  @ViewChild('svgCanvas') svgCanvas!: ElementRef<SVGSVGElement>;

  constructor(private cdr: ChangeDetectorRef) {}

  circles: Circle[] = [];
  connections: Connection[] = [];
  mousePos = { x: 0, y: 0 };
  animationId: number | null = null;
  animationTimeoutId: any = null;
  private readonly ESCAPE_DISTANCE = 120;
  private readonly ESCAPE_FORCE = 3;
  private readonly CONNECTION_DISTANCE = 35;
  private readonly DAMPING = 0.92;
  private readonly FRICTION = 0.96;
  private readonly MAX_SPEED = 4;
  private readonly MOVEMENT_RADIUS = 150; // Max distance from original position
  private readonly RANDOM_FORCE = 0.5;

  // SVG circles data from your design
  private circlesData = {
    blue: [
      { x: 26.96508, y: 90.2005 },
      { x: 15.323415, y: 84.908829 },
      { x: 44.956749, y: 71.150497 },
      { x: 53.158833, y: 106.0755 },
      { x: 63.212997, y: 112.95467 },
      { x: 82.792168, y: 126.44842 },
      { x: 82.792168, y: 132.00467 },
      { x: 83.585915, y: 138.88383 },
      { x: 67.975494, y: 146.82133 },
      { x: 62.154663, y: 149.46716 },
      { x: 53.688, y: 146.29216 },
      { x: 53.158833, y: 152.11301 },
      { x: 89.142166, y: 157.66925 },
      { x: 81.204666, y: 148.14426 },
      { x: 101.84216, y: 155.02342 },
      { x: 119.30466, y: 158.19841 },
      { x: 124.59633, y: 162.16716 },
      { x: 122.21508, y: 143.38174 },
      { x: 120.62758, y: 134.12134 },
      { x: 118.7755, y: 121.9505 },
      { x: 114.80675, y: 101.84216 },
      { x: 86.49633, y: 117.188 },
      { x: 142.85258, y: 159.78592 },
      { x: 147.87967, y: 116.65883 },
      { x: 154.75883, y: 122.21508 },
      { x: 155.55258, y: 103.42966 },
      { x: 162.43175, y: 83.321335 },
      { x: 185.97966, y: 87.554665 },
      { x: 106.34008, y: 178.04216 },
      { x: 107.39841, y: 185.18591 },
      { x: 94.43383, y: 185.4505 },
      { x: 93.375496, y: 190.213 }
    ],
    orange: [
      { x: 71.785927, y: 129.76323 },
      { x: 72.156097, y: 137.11737 },
      { x: 72.156097, y: 145.23383 },
      { x: 74.250343, y: 150.3309 },
      { x: 77.005714, y: 159.56862 },
      { x: 77.589516, y: 164.37868 },
      { x: 67.597427, y: 161.83505 },
      { x: 61.661385, y: 170.32997 },
      { x: 73.401016, y: 187.69179 },
      { x: 48.396332, y: 185.18591 },
      { x: 46.015079, y: 179.10049 },
      { x: 39.929665, y: 173.54425 },
      { x: 64.800499, y: 204.23592 },
      { x: 91.258827, y: 170.63383 },
      { x: 106.0755, y: 171.42758 },
      { x: 119.04008, y: 171.69217 },
      { x: 120.363, y: 183.33383 },
      { x: 147.61508, y: 186.24425 },
      { x: 140.47133, y: 175.66092 },
      { x: 135.70883, y: 171.42758 },
      { x: 132.00467, y: 158.99217 },
      { x: 130.68175, y: 151.05467 },
      { x: 130.68175, y: 140.73592 },
      { x: 130.41716, y: 130.41716 },
      { x: 141.79425, y: 130.41716 },
      { x: 152.90675, y: 131.21092 },
      { x: 153.43591, y: 139.94217 },
      { x: 151.58383, y: 145.23383 },
      { x: 139.67758, y: 151.31924 },
      { x: 164.54842, y: 172.7505 },
      { x: 172.48592, y: 165.07758 },
      { x: 174.86717, y: 172.48592 },
      { x: 176.45467, y: 186.24425 },
      { x: 162.43175, y: 211.11508 },
      { x: 183.06924, y: 149.20258 },
      { x: 196.563, y: 152.37758 },
      { x: 197.62132, y: 135.97342 },
      { x: 170.63383, y: 133.063 },
      { x: 162.16716, y: 132.79842 },
      { x: 129.09425, y: 121.42133 },
      { x: 125.91925, y: 115.6005 },
      { x: 117.188, y: 114.27758 },
      { x: 107.39841, y: 114.013 },
      { x: 100.51925, y: 114.27758 },
      { x: 99.460915, y: 121.9505 },
      { x: 57.127583, y: 134.38591 },
      { x: 46.279663, y: 137.56091 },
      { x: 24.319248, y: 141.52966 },
      { x: 56.862999, y: 108.19217 },
      { x: 60.831749, y: 99.990082 },
      { x: 68.240082, y: 91.788002 },
      { x: 73.796333, y: 104.22342 },
      { x: 76.706749, y: 114.27758 },
      { x: 69.562996, y: 121.68591 },
      { x: 96.021332, y: 92.846329 },
      { x: 111.89633, y: 92.846329 },
      { x: 112.69008, y: 76.971329 },
      { x: 137.8255, y: 110.57342 },
      { x: 143.38174, y: 97.608833 },
      { x: 65.329666, y: 227.78383 },
      { x: 172.7505, y: 239.95467 },
      { x: 166.4005, y: 65.329666 },
      { x: 120.09841, y: 54.746334 },
      { x: 89.935913, y: 55.804665 },
      { x: 112.4255, y: 249.74425 },
      { x: 28.55258, y: 56.598415 }
    ]
  };

  ngAfterViewInit(): void {
    this.initializeCircles();
    // Delay animation start to prevent fast-forward frame loading
    this.animationTimeoutId = setTimeout(() => {
      this.startAnimation();
    }, 100);
  }

  private initializeCircles(): void {
    let id = 0;
    
    // Initialize blue circles
    this.circlesData.blue.forEach(pos => {
      this.circles.push(this.createCircle(id++, pos, 'blue'));
    });

    // Initialize orange circles
    this.circlesData.orange.forEach(pos => {
      this.circles.push(this.createCircle(id++, pos, 'orange'));
    });
  }

  private createCircle(id: number, pos: { x: number; y: number }, group: 'blue' | 'orange'): Circle {
    return {
      id: `circle-${id}`,
      x: pos.x * 5.5,
      y: pos.y * 5.5,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      originalX: pos.x * 5.5,
      originalY: pos.y * 5.5,
      group,
      radius: 8
    };
  }

  private startAnimation(): void {
    const animate = () => {
      this.updateCircles();
      this.updateConnections();
      this.cdr.markForCheck();
      this.animationId = requestAnimationFrame(animate);
    };
    this.animationId = requestAnimationFrame(animate);
  }

  private updateCircles(): void {
    this.circles.forEach(circle => {
      // Apply stronger random drift for more movement
      if (Math.random() < 0.15) {
        circle.vx += (Math.random() - 0.5) * this.RANDOM_FORCE;
        circle.vy += (Math.random() - 0.5) * this.RANDOM_FORCE;
      }

      // Gentle return to original position (loose tether)
      const dx = circle.originalX - circle.x;
      const dy = circle.originalY - circle.y;
      const distanceFromOrigin = Math.sqrt(dx * dx + dy * dy);

      // Soft boundary - only apply force if getting too far
      if (distanceFromOrigin > this.MOVEMENT_RADIUS) {
        const excessDistance = distanceFromOrigin - this.MOVEMENT_RADIUS;
        const boundaryForce = 0.08 + (excessDistance / 100) * 0.1; // Stronger as it gets further
        circle.vx += (dx / distanceFromOrigin) * boundaryForce;
        circle.vy += (dy / distanceFromOrigin) * boundaryForce;
      } else {
        // Weak restoring force to keep it from drifting too far
        const returnForce = 0.005;
        circle.vx += dx * returnForce;
        circle.vy += dy * returnForce;
      }

      // Mouse escape
      const mouseDx = circle.x - this.mousePos.x;
      const mouseDy = circle.y - this.mousePos.y;
      const mouseDistance = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy);

      if (mouseDistance < this.ESCAPE_DISTANCE && mouseDistance > 0) {
        const force = this.ESCAPE_FORCE / (mouseDistance + 0.5);
        circle.vx += (mouseDx / mouseDistance) * force;
        circle.vy += (mouseDy / mouseDistance) * force;
      }

      // Apply friction and damping
      circle.vx *= this.FRICTION;
      circle.vy *= this.DAMPING;

      // Limit speed
      const speed = Math.sqrt(circle.vx * circle.vx + circle.vy * circle.vy);
      if (speed > this.MAX_SPEED) {
        circle.vx = (circle.vx / speed) * this.MAX_SPEED;
        circle.vy = (circle.vy / speed) * this.MAX_SPEED;
      }

      // Update position
      circle.x += circle.vx;
      circle.y += circle.vy;
    });
  }

  private updateConnections(): void {
    const desiredConnections: Array<{ from: Circle; to: Circle }> = [];
    const opacityTransitionSpeed = 0.08;

    // Build list of desired connections
    this.circles.forEach(circle => {
      const distances = this.circles
        .filter(c => c.id !== circle.id)
        .map(c => ({
          circle: c,
          distance: Math.sqrt((c.x - circle.x) ** 2 + (c.y - circle.y) ** 2)
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 2);

      distances.forEach(({ circle: targetCircle }) => {
        const connectionExists = desiredConnections.some(
          conn => (conn.from.id === circle.id && conn.to.id === targetCircle.id) ||
                   (conn.from.id === targetCircle.id && conn.to.id === circle.id)
        );

        if (!connectionExists) {
          desiredConnections.push({ from: circle, to: targetCircle });
        }
      });
    });

    // Update opacity for existing connections
    this.connections.forEach(conn => {
      const shouldExist = desiredConnections.some(
        desired => (desired.from.id === conn.from.id && desired.to.id === conn.to.id) ||
                    (desired.from.id === conn.to.id && desired.to.id === conn.from.id)
      );
      conn.targetOpacity = shouldExist ? 1 : 0;
    });

    // Add new connections with opacity 0
    desiredConnections.forEach(desired => {
      if (!this.connections.find(
        conn => (conn.from.id === desired.from.id && conn.to.id === desired.to.id) ||
                 (conn.from.id === desired.to.id && conn.to.id === desired.from.id)
      )) {
        this.connections.push({
          from: desired.from,
          to: desired.to,
          opacity: 0,
          targetOpacity: 1
        });
      }
    });

    // Smoothly transition opacity
    this.connections.forEach(conn => {
      if (conn.opacity < conn.targetOpacity) {
        conn.opacity = Math.min(conn.opacity + opacityTransitionSpeed, conn.targetOpacity);
      } else if (conn.opacity > conn.targetOpacity) {
        conn.opacity = Math.max(conn.opacity - opacityTransitionSpeed, conn.targetOpacity);
      }
    });

    // Remove fully transparent connections
    this.connections = this.connections.filter(conn => conn.opacity > 0.01);
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.svgCanvas) {
      const rect = this.svgCanvas.nativeElement.getBoundingClientRect();
      this.mousePos.x = event.clientX - rect.left;
      this.mousePos.y = event.clientY - rect.top;
    }
  }

  getCircleColor(group: 'blue' | 'orange'): string {
    return group === 'blue' ? '#08bcb9' : '#eeaa45';
  }

  getConnectionColor(connection: Connection): string {
    // Use the color of the "from" circle
    return this.getCircleColor(connection.from.group);
  }

  isCircleNearMouse(circle: Circle): boolean {
    const dx = circle.x - this.mousePos.x;
    const dy = circle.y - this.mousePos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < this.ESCAPE_DISTANCE;
  }

  getCircleOpacity(circle: Circle): number {
    if (this.isCircleNearMouse(circle)) {
      return 1;
    }
    return 0.6;
  }

  ngOnDestroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.animationTimeoutId !== null) {
      clearTimeout(this.animationTimeoutId);
    }
  }
}
