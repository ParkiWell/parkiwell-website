/** The little of WebGL that this site needs: one shader on a rectangle. */
const vertex = `#version 300 es
in vec2 corner;
out vec2 at;
void main() {
  at = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

/**
 * Prepare a canvas for a fragment shader. Returns null when the browser cannot
 * run it, and calls `onLost` if the graphics card gives it up later.
 */
export function startDrawing(
  canvas: HTMLCanvasElement,
  fragment: string,
  onLost: () => void,
) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl || gl.isContextLost()) return null;

  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const units = new Map<string, number>();
  const select = (name: string) => {
    let unit = units.get(name);
    const isNew = unit === undefined;
    if (unit === undefined) {
      unit = units.size;
      units.set(name, unit);
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
    }
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (!isNew) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
  };

  const lost = (event: Event) => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    /**
     * Hand over a picture. WebKit can fail to read one that is already decoded,
     * and the result says whether it arrived.
     */
    setImage(name: string, image: TexImageSource) {
      select(name);
      // The page expects colors that are already multiplied by alpha. This
      // applies to images only, and browsers warn when it is on for raw data.
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      );
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      return gl.getError() === gl.NO_ERROR;
    },
    /** Two numbers for each point of a grid. */
    setData(name: string, data: Float32Array, width: number, height: number) {
      select(name);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RG16F,
        width,
        height,
        0,
        gl.RG,
        gl.FLOAT,
        data,
      );
    },
    resize(width: number, height: number, sharpest: number) {
      const scale = Math.min(window.devicePixelRatio, sharpest);
      const across = Math.round(width * scale);
      const down = Math.round(height * scale);
      if (canvas.width === across && canvas.height === down) return;
      canvas.width = across;
      canvas.height = down;
      gl.viewport(0, 0, across, down);
    },
    draw(values: Record<string, readonly number[]>) {
      for (const [name, value] of Object.entries(values)) {
        const location = gl.getUniformLocation(program, name);
        if (value.length === 1) gl.uniform1f(location, value[0]);
        else if (value.length === 2) gl.uniform2fv(location, value);
        else if (value.length === 3) gl.uniform3fv(location, value);
        else gl.uniform4fv(location, value);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    stop() {
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteProgram(program);
    },
  };
}
