"use client";

import { useEffect, useRef, useState } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";
import { useMotionPreference } from "@/hooks/useMotionPreference";

const VERT_SHADER = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG_SHADER = `
precision mediump float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;

// Hash noise function
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453123);
}

// 2D Smooth Noise
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Fractional Brownian Motion
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  vec2 shift = vec2(100.0);
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 3; ++i) {
    v += a * noise(p);
    p = rot * p * 2.0 + shift;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution.xy) / min(u_resolution.x, u_resolution.y);

  // Slow liquid paper-sky drift
  float t = u_time * 0.10;
  vec2 flow = vec2(
    fbm(p * 0.75 + vec2(t * 0.25, t * 0.15)),
    fbm(p * 0.75 - vec2(t * 0.15, t * 0.30))
  );

  float density = fbm(p * 1.1 + flow * 1.4);

  // Soft sky-blue wash tracking cursor (no dark ink)
  vec2 mouseNorm = (u_mouse * 2.0 - 1.0);
  float distToMouse = length(p - vec2(mouseNorm.x, -mouseNorm.y));
  float skyWashFactor = smoothstep(0.55, 0.05, distToMouse) * 0.30;

  // Delicate paper-sky grain
  float grain = (hash(uv * 420.0 + fract(u_time * 0.01)) - 0.5) * 0.025;

  // Cream & Soft Blue Palette
  vec3 cCream100 = vec3(0.973, 0.949, 0.894); // #F8F2E4 page background
  vec3 cCream50  = vec3(1.0, 0.984, 0.949);   // #FFFBF2 card surface
  vec3 cSky100   = vec3(0.890, 0.933, 0.973); // #E3EEF8 powder blue
  vec3 cSkyWash  = vec3(0.812, 0.878, 0.945); // #CFE0F1 soft cursor wash

  vec3 color = mix(cCream100, cCream50, smoothstep(0.2, 0.8, density));
  color = mix(color, cSky100, flow.x * 0.45);
  color = mix(color, cSkyWash, skyWashFactor);
  color += grain;

  gl_FragColor = vec4(color, 1.0);
}
`;

export function BackgroundShader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const { isReduced, isOff } = useMotionPreference();

  useEffect(() => {
    if (isOff) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: Renderer;
    let gl: any;
    let canvas: HTMLCanvasElement;
    try {
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.0 : 1.5);

      renderer = new Renderer({
        alpha: false,
        depth: false,
        powerPreference: "low-power",
        dpr,
      });
      gl = renderer.gl;
      canvas = gl.canvas as HTMLCanvasElement;
      container.appendChild(canvas);
    } catch {
      setWebglSupported(false);
      return;
    }

    const geometry = new Triangle(gl);

    const program = new Program(gl, {
      vertex: VERT_SHADER,
      fragment: FRAG_SHADER,
      uniforms: {
        u_resolution: { value: [canvas.width, canvas.height] },
        u_time: { value: 0 },
        u_mouse: { value: [0.5, 0.5] },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height);
      program.uniforms.u_resolution.value = [canvas.width, canvas.height];
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      program.uniforms.u_mouse.value = [
        e.clientX / window.innerWidth,
        e.clientY / window.innerHeight,
      ];
    };
    window.addEventListener("mousemove", handleMouseMove);

    // If reduced motion, render single static frame and stop
    if (isReduced) {
      program.uniforms.u_time.value = 1.0;
      renderer.render({ scene: mesh });
      return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("mousemove", handleMouseMove);
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      };
    }

    let animationId: number;
    let isTabVisible = true;
    let lastTime = performance.now();

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const render = (time: number) => {
      animationId = requestAnimationFrame(render);
      if (!isTabVisible) return;

      // 30-45fps throttle on low-end
      const delta = time - lastTime;
      if (delta < 22) return;
      lastTime = time;

      program.uniforms.u_time.value = time * 0.001;
      renderer.render({ scene: mesh });
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, [isReduced, isOff]);

  if (isOff || !webglSupported) {
    return (
      <div
        className="fixed inset-0 pointer-events-none -z-10 bg-[var(--cream-100)] paper-grain"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden"
      aria-hidden="true"
    />
  );
}
