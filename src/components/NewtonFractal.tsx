import { MouseEvent, useEffect, useState } from 'react'
import { roots as defaultRootsList, colors } from '../config/config'

import vertexShaderSource from '../shaders/vertex.glsl?raw'
import fragmentShaderSource from '../shaders/fragment.glsl?raw'

let canvas: HTMLCanvasElement = null
let shaderProgram: WebGLProgram = null
let gl: WebGL2RenderingContext = null

export interface Props {
  iterations: number
  order: number
}

function screenAxisToComplex(x: number, y: number): number[] {
  return [
    ((x - canvas.width / 2) / canvas.height) * 2,
    -((y - canvas.height / 2) / canvas.height) * 2,
  ]
}
interface DragInfo {
  mode?: 'drag' | 'translate'
  rootIndex?: number
  dragging?: boolean
  lastPoint?: number[]
}

let dragInfo: DragInfo = {}

export default function NewtonFractal(props: Props) {
  const { iterations, order } = props
  const [cursor, setCursor] = useState('default')

  /** Init and draw */
  useEffect(() => {
    canvas = document.getElementById('canvas') as HTMLCanvasElement
    initGL(canvas, { iterations, order })
  }, [])

  /** Update scene */
  useEffect(() => {
    if (shaderProgram) {
      updateScene(window.innerWidth, window.innerHeight, iterations, defaultRootsList[order])
    }
  }, [iterations, order])

  function checkCursorRoot(x: number, y: number): number {
    return defaultRootsList[order].findIndex(root => Math.hypot(x - root[0], y - root[1]) < 0.008)
  }

  const handleMouseDown = (e: MouseEvent) => {
    const { clientX, clientY } = e
    const [x, y] = screenAxisToComplex(clientX, clientY)
    dragInfo.rootIndex = checkCursorRoot(x, y)
    dragInfo.mode = dragInfo.rootIndex >= 0 ? 'drag' : 'translate'
    dragInfo.lastPoint = [x, y]
    dragInfo.dragging = true
    setCursor(dragInfo.mode === 'drag' ? 'grabbing' : 'move')
  }

  const handleMouseMove = (e: MouseEvent) => {
    const { clientX, clientY } = e
    const [x, y] = screenAxisToComplex(clientX, clientY)
    if (dragInfo.dragging) {
      setCursor(dragInfo.mode === 'drag' ? 'grabbing' : 'move')
      if (dragInfo.mode === 'drag') {
        defaultRootsList[order][dragInfo.rootIndex] = [x, y]
        updateScene(window.innerWidth, window.innerHeight, iterations, defaultRootsList[order])
      }
    } else {
      dragInfo.rootIndex = checkCursorRoot(x, y)
      setCursor(dragInfo.rootIndex >= 0 ? 'grab' : 'default')
    }
  }

  const handleMouseUp = (e: MouseEvent) => {
    dragInfo.dragging = false
  }

  return (
    <>
      <canvas
        style={{ cursor }}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        id='canvas'
      />
    </>
  )
}
async function initGL(canvas: HTMLCanvasElement, opts?: any) {
  canvas.onwheel = (e: WheelEvent) => e.preventDefault()
  canvas.height = window.innerHeight
  canvas.width = window.innerWidth
  gl = canvas.getContext('webgl2')

  if (!gl) {
    throw new Error('WebGL 2 not supported')
  }

  shaderProgram = initShaderProgram(gl, vertexShaderSource, fragmentShaderSource)
  const vertexPosition = gl.getAttribLocation(shaderProgram, 'aVertexPosition')
  const projectionMatrix = gl.getUniformLocation(shaderProgram, 'uProjectionMatrix')
  const modelViewMatrix = gl.getUniformLocation(shaderProgram, 'uModelViewMatrix')

  const positionBuffer = initBuffer()
  drawScene(gl, positionBuffer, shaderProgram)

  function drawScene(gl: WebGL2RenderingContext, buffer: WebGLBuffer, shaderProgram: WebGLProgram) {
    gl.clearColor(0.0, 0.0, 0.0, 1.0)
    gl.clearDepth(1.0)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.vertexAttribPointer(vertexPosition, 2, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(gl.getAttribLocation(shaderProgram, 'aVertexPosition'))

    gl.useProgram(shaderProgram)

    updateScene(canvas.width, canvas.height, opts.iterations, defaultRootsList[opts.order])
  }

  function initBuffer() {
    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)

    const vertices = [1.0, 1.0, -1.0, 1.0, 1.0, -1.0, -1.0, -1.0]

    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)

    return positionBuffer
  }
}

function updateScene(width: number, height: number, iterations: number, roots: Array<number[]>) {
  gl.uniform1f(gl.getUniformLocation(shaderProgram, 'width'), width)
  gl.uniform1f(gl.getUniformLocation(shaderProgram, 'height'), height)
  gl.uniform1i(gl.getUniformLocation(shaderProgram, 'iterations'), iterations)
  gl.uniform2fv(gl.getUniformLocation(shaderProgram, 'roots'), roots.flat())
  gl.uniform1i(gl.getUniformLocation(shaderProgram, 'rootCount'), roots.length)
  gl.uniform3fv(gl.getUniformLocation(shaderProgram, 'colors'), colors.flat())

  const offset = 0
  const vertexCount = 4
  gl.drawArrays(gl.TRIANGLE_STRIP, offset, vertexCount)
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
