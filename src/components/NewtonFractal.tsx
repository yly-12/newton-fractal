import { useEffect, useState } from 'react'

export default function NewtonFractal() {
  const [iterations, setIterations] = useState(50)

  /** init */
  useEffect(() => {
    console.log('init')
    const canvas = document.getElementById('canvas') as HTMLCanvasElement
    initGL(canvas, { iterations })
  }, [iterations])

  return (
    <>
      <canvas id='canvas' />
      <input
        className='fixed top-0 right-0'
        type='number'
        min={0}
        max={500}
        step={1}
        value={iterations}
        onChange={e => setIterations(Number(e.target.value))}
      />
    </>
  )
}
async function initGL(canvas: HTMLCanvasElement, opts?: any) {
  canvas.onwheel = (e: WheelEvent) => e.preventDefault()
  canvas.height = window.innerHeight
  canvas.width = window.innerWidth
  const gl: WebGL2RenderingContext = canvas.getContext('webgl2')

  if (!gl) {
    throw new Error('WebGL 2 not supported')
  }

  const vertexShaderSource = await (await fetch('/src/shaders/vertex.glsl')).text()
  const fragmentShaderSource = await (await fetch('/src/shaders/fragment.glsl')).text()

  const shaderProgram = initShaderProgram(gl, vertexShaderSource, fragmentShaderSource)
  const vertexPosition = gl.getAttribLocation(shaderProgram, 'aVertexPosition')

  const positionBuffer = initBuffer()
  drawScene(gl, positionBuffer)

  function drawScene(gl: WebGL2RenderingContext, buffer: WebGLBuffer) {
    gl.clearColor(0.0, 0.0, 0.0, 1.0)
    gl.clearDepth(1.0)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.vertexAttribPointer(vertexPosition, 2, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(vertexPosition)

    gl.useProgram(shaderProgram)

    gl.uniform1f(gl.getUniformLocation(shaderProgram, 'width'), canvas.width)
    gl.uniform1f(gl.getUniformLocation(shaderProgram, 'height'), canvas.height)
    gl.uniform1i(gl.getUniformLocation(shaderProgram, 'steps'), opts.iterations)

    const offset = 0
    const vertexCount = 4
    gl.drawArrays(gl.TRIANGLE_STRIP, offset, vertexCount)
  }

  function initBuffer() {
    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)

    const vertices = [1.0, 1.0, -1.0, 1.0, 1.0, -1.0, -1.0, -1.0]

    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)

    return positionBuffer
  }
}

function initShaderProgram(
  gl: WebGL2RenderingContext,
  vSource: string,
  fSource: string
): WebGLProgram {
  const vShader = loadShader(gl, gl.VERTEX_SHADER, vSource)
  const fShader = loadShader(gl, gl.FRAGMENT_SHADER, fSource)

  const shaderProgram = gl.createProgram()
  gl.attachShader(shaderProgram, vShader)
  gl.attachShader(shaderProgram, fShader)
  gl.linkProgram(shaderProgram)

  if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
    console.log(gl.getProgramInfoLog(shaderProgram))
    alert('Unable to initialize the shader program: ' + gl.getProgramInfoLog(shaderProgram))
    return null
  }
  return shaderProgram

  function loadShader(gl: WebGL2RenderingContext, type: number, source: string) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      alert('An error occurred compiling the shaders: ' + gl.getShaderInfoLog(shader))
      gl.deleteShader(shader)
      return null
    }
    return shader
  }
}

// window.onload = initApp

// window.onresize = () => {
//   const canvas = document.getElementById('canvas') as HTMLCanvasElement
//   canvas.width = window.innerWidth
//   canvas.height = window.innerHeight
//   // initApp()
// }
