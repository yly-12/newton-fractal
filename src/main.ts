import './style.css'
import { mat4 } from 'gl-matrix'

function initShaderProgram(gl: WebGL2RenderingContext, vSource: string, fSource: string) {
  const vShader = loadShader(gl, gl.VERTEX_SHADER, vSource)
  const fShader = loadShader(gl, gl.FRAGMENT_SHADER, fSource)

  const shaderProgram = gl.createProgram()
  gl.attachShader(shaderProgram, vShader)
  gl.attachShader(shaderProgram, fShader)
  gl.linkProgram(shaderProgram)

  if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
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

async function initApp() {
  const canvas = document.getElementById('canvas') as HTMLCanvasElement
  canvas.height = window.innerHeight
  canvas.width = window.innerWidth
  const gl: WebGL2RenderingContext = canvas.getContext('webgl2')

  if (!gl) {
    throw new Error('WebGL 2 not supported')
  }

  const vertexShaderSource = await (await fetch('/src/shaders/vertex.glsl')).text()
  const fragmentShaderSource = await (await fetch('/src/shaders/fragment.glsl')).text()

  const shaderProgram = initShaderProgram(gl, vertexShaderSource, fragmentShaderSource)

  const programInfo = {
    program: shaderProgram,
    attribLocations: {
      vertexPosition: gl.getAttribLocation(shaderProgram, 'aVertexPosition'),
    },
    uniformLocations: {
      projectionMatrix: gl.getUniformLocation(shaderProgram, 'uPMatrix'),
      modelViewMatrix: gl.getUniformLocation(shaderProgram, 'uMVMatrix'),
    },
  }
  const bufferData = initBuffers()
  drawScene(gl, programInfo, bufferData)

  function drawScene(gl: WebGL2RenderingContext, programInfo, buffers) {
    gl.clearColor(0.0, 0.0, 0.0, 1.0)
    gl.clearDepth(1.0)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    const projectionMatrix = mat4.create()
    mat4.perspective(
      projectionMatrix,
      (45 * Math.PI) / 180,
      gl.canvas.clientWidth / gl.canvas.clientHeight,
      0.1,
      100.0
    )

    const modelViewMatrix = mat4.create()
    mat4.translate(modelViewMatrix, modelViewMatrix, [-0.0, 0.0, -10.0])

    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.position)
    {
      const numComponents = 3
      const type = gl.FLOAT
      const normalize = false
      const stride = 0
      const offset = 0
      gl.vertexAttribPointer(
        programInfo.attribLocations.vertexPosition,
        numComponents,
        type,
        normalize,
        stride,
        offset
      )
      gl.enableVertexAttribArray(programInfo.attribLocations.vertexPosition)
    }

    gl.useProgram(programInfo.program)
    gl.uniformMatrix4fv(programInfo.uniformLocations.projectionMatrix, false, projectionMatrix)
    gl.uniformMatrix4fv(programInfo.uniformLocations.modelViewMatrix, false, modelViewMatrix)

    const offset = 0
    const vertexCount = 4
    gl.drawArrays(gl.TRIANGLE_STRIP, offset, vertexCount)
  }

  function initBuffers() {
    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)

    // prettier-ignore
    const vertices = [
      1.0, 1.0, 1.0,
      -1.0, 1.0, -1.0,
      1.0, -1.0, 1.0,
      -1.0, -1.0, -1.0,
    ]

    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)

    return { position: positionBuffer }
  }
}

window.onload = initApp

window.onresize = () => {
  const canvas = document.getElementById('canvas') as HTMLCanvasElement
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  // initApp()
}
