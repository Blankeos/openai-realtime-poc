import { createSignal, onMount, type VoidProps } from "solid-js"

export const Shader = (
  props: VoidProps<{ ref?: (_ref: HTMLCanvasElement) => void; speed?: number }>
) => {
  let canvasRef!: HTMLCanvasElement
  let frameRef: number = 0
  const [isLoaded, setIsLoaded] = createSignal(false)

  const render = () => {
    const canvas = canvasRef
    if (!canvas) return

    const gl = canvas.getContext("webgl")
    if (!gl) return

    // Vertex shader source
    const vertShaderSrc = `
      attribute vec2 aPosition;
      void main() {
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `

    // Fragment shader source (converted from mainImage)
    const fragShaderSrc = `
      precision highp float;
      uniform float iTime;
      uniform vec2 iResolution;

      float colormap_red(float x) {
        if (x < 0.0) {
          return 54.0 / 255.0;
        } else if (x < 20049.0 / 82979.0) {
          return (829.79 * x + 54.51) / 255.0;
        } else {
          return 1.0;
        }
      }

      float colormap_green(float x) {
        if (x < 20049.0 / 82979.0) {
          return 0.0;
        } else if (x < 327013.0 / 810990.0) {
          return (8546482679670.0 / 10875673217.0 * x - 2064961390770.0 / 10875673217.0) / 255.0;
        } else if (x <= 1.0) {
          return (103806720.0 / 483977.0 * x + 19607415.0 / 483977.0) / 255.0;
        } else {
          return 1.0;
        }
      }

      float colormap_blue(float x) {
        if (x < 0.0) {
          return 54.0 / 255.0;
        } else if (x < 7249.0 / 82979.0) {
          return (829.79 * x + 54.51) / 255.0;
        } else if (x < 20049.0 / 82979.0) {
          return 127.0 / 255.0;
        } else if (x < 327013.0 / 810990.0) {
          return (792.02249341361393720147485376583 * x - 64.364790735602331034989206222672) / 255.0;
        } else {
          return 1.0;
        }
      }

      vec4 colormap(float x) {
        return vec4(colormap_red(x), colormap_green(x), colormap_blue(x), 1.0);
      }

      float rand(vec2 n) {
        return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 ip = floor(p);
        vec2 u = fract(p);
        u = u*u*(3.0-2.0*u);

        float res = mix(
          mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
          mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
        return res*res;
      }

      const mat2 mtx = mat2( 0.80,  0.60, -0.60,  0.80 );

      float fbm(vec2 p) {
        float f = 0.0;

        f += 0.500000*noise(p + iTime); p = mtx*p*2.02;
        f += 0.031250*noise(p); p = mtx*p*2.01;
        f += 0.250000*noise(p); p = mtx*p*2.03;
        f += 0.125000*noise(p); p = mtx*p*2.01;
        f += 0.062500*noise(p); p = mtx*p*2.04;
        f += 0.015625*noise(p + sin(iTime));

        return f/0.96875;
      }

      float pattern(vec2 p) {
        return fbm(p + fbm(p + fbm(p)));
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / iResolution.x;
        float shade = pattern(uv);
        gl_FragColor = vec4(colormap(shade).rgb, shade);
      }
    `

    // Compile shaders
    const vertShader = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vertShader, vertShaderSrc)
    gl.compileShader(vertShader)

    const fragShader = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fragShader, fragShaderSrc)
    gl.compileShader(fragShader)

    // Create program
    const program = gl.createProgram()!
    gl.attachShader(program, vertShader)
    gl.attachShader(program, fragShader)
    gl.linkProgram(program)
    gl.useProgram(program)

    // Set up vertex buffer
    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
    const vertexBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)

    const aPosition = gl.getAttribLocation(program, "aPosition")
    gl.enableVertexAttribArray(aPosition)
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0)

    // Set uniforms
    const iTimeLocation = gl.getUniformLocation(program, "iTime")
    const iResolutionLocation = gl.getUniformLocation(program, "iResolution")

    const animate = (time: number) => {
      gl.uniform1f(iTimeLocation, time * 0.001 * (props.speed ?? 1))
      gl.uniform2f(iResolutionLocation, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      frameRef = requestAnimationFrame(animate)
    }

    // Clean up previous animation frame
    if (frameRef) {
      cancelAnimationFrame(frameRef)
    }

    animate(performance.now())
    setIsLoaded(true)
  }

  onMount(() => {
    const canvas = canvasRef
    if (!canvas) return

    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        render()
      }
    }

    resize()
    window.addEventListener("resize", resize)

    return () => {
      window.removeEventListener("resize", resize)
      if (frameRef) {
        cancelAnimationFrame(frameRef)
      }
    }
  })

  return (
    <canvas
      ref={(_ref) => {
        canvasRef = _ref
        props.ref?.(_ref)
      }}
      class={`block h-40 w-40 rounded-full bg-black transition-opacity ${isLoaded() ? "opacity-100" : "opacity-0"}`}
    />
  )
}
