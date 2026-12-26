/* SharviumX 3D Core Engine - zero dependencies, offline WebGL */
(function () {
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes; uniform vec2 uPointer; uniform float uTime; uniform vec3 uAccent;',
    'float sdSphere(vec3 p,float r){return length(p)-r;}',
    'float sdTorus(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}',
    'float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
    'float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);',
    ' return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x),',
    ' mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),',
    ' mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),',
    ' mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'vec2 map(vec3 p){',
    ' float t=uTime*.25;',
    ' vec3 q=p; q.xz*=mat2(cos(t),-sin(t),sin(t),cos(t));',
    ' float core=sdSphere(p,1.05)+.06*noise(p*3.+t);',
    ' float ring1=sdTorus(q,vec2(2.15,.035));',
    ' vec3 r2=p; r2.xy*=mat2(cos(t*.7),-sin(t*.7),sin(t*.7),cos(t*.7));',
    ' float ring2=sdTorus(r2,vec2(2.55,.022));',
    ' float rings=min(ring1,ring2);',
    ' return core<rings?vec2(core,1.):vec2(rings,2.);}',
    'vec3 norm(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(',
    ' map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}',
    'void main(){',
    ' vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;',
    ' vec3 ro=vec3(uPointer.x*.55,uPointer.y*.35,5.2);',
    ' vec3 rd=normalize(vec3(uv,-1.65));',
    ' float d=0.,glow=0.,id=0.;',
    ' for(int i=0;i<68;i++){vec3 p=ro+rd*d;vec2 h=map(p);',
    '  glow+=.014/(.02+abs(h.x)); if(h.x<.003){id=h.y;break;} d+=h.x*.72; if(d>11.)break;}',
    ' vec3 col=vec3(.012,.010,.018);',
    ' vec3 p=ro+rd*d;',
    ' if(id>0.){vec3 n=norm(p);vec3 l=normalize(vec3(1.2,1.4,2.));',
    '  float diff=max(dot(n,l),0.);float rim=pow(1.-max(dot(n,-rd),0.),2.5);',
    '  col=(id<1.5?uAccent*.55+vec3(.28,.06,.03):uAccent*.9)*(diff*.6+.2)+uAccent*rim*.9;}',
    ' col+=uAccent*glow*.16;',
    ' float star=step(.996,hash(vec3(floor(uv*140.),floor(uTime*.2))));',
    ' col+=vec3(star)*.25;',
    ' col*=1.-.35*length(uv);',
    ' col=pow(col,vec3(.85));',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function mount(canvas, opts) {
    opts = opts || {};
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return null;
    function shader(type, source) {
      var s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }
    var vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var res = gl.getUniformLocation(prog, 'uRes');
    var ptr = gl.getUniformLocation(prog, 'uPointer');
    var tim = gl.getUniformLocation(prog, 'uTime');
    var acc = gl.getUniformLocation(prog, 'uAccent');
    var hex = opts.accent || '#e11d48';
    var rgb = [parseInt(hex.slice(1,3),16)/255, parseInt(hex.slice(3,5),16)/255, parseInt(hex.slice(5,7),16)/255];
    var pointer = [0, 0], target = [0, 0], start = performance.now();
    window.addEventListener('pointermove', function (e) {
      target[0] = (e.clientX / window.innerWidth - .5) * 2;
      target[1] = -(e.clientY / window.innerHeight - .5) * 2;
    });
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener('resize', resize); resize();
    function frame(now) {
      pointer[0] += (target[0] - pointer[0]) * .05;
      pointer[1] += (target[1] - pointer[1]) * .05;
      gl.uniform2f(res, canvas.width, canvas.height);
      gl.uniform2f(ptr, pointer[0], pointer[1]);
      gl.uniform1f(tim, (now - start) / 1000 * (opts.speed || 1));
      gl.uniform3f(acc, rgb[0], rgb[1], rgb[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return prog;
  }
  window.SX3D = { mount: mount };
})();
