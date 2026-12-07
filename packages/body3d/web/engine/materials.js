// Materials for the anatomy: muscles get a fibre texture along each part's fibre direction,
// colour and glow that fade into white tendon, and a slight wet sheen; the frame
// (mannequin head, hands and feet, bones) is matte ivory; skin is a faint shell.
import { anatomy, palette } from './tokens.js';

const FIBRE_FREQ = '300.';
const FIBRE_BUMP_M = '.0009';
// Tendon weight below which a vertex is all muscle: heat and glow fade out over the rest.
const TENDON_FROM = '.15';

export function muscleMaterial(THREE) {
  const m = new THREE.MeshPhysicalMaterial({
    roughness: 0.46, clearcoat: 0.3, clearcoatRoughness: 0.45,
    emissive: palette.violet[500], emissiveIntensity: 0, envMapIntensity: 0.55,
  });
  m.onBeforeCompile = sh => {
    sh.uniforms.tendonCol = { value: new THREE.Color(anatomy.tendon) };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float tendon; attribute vec3 fiber; varying float vTendon; varying vec3 vRest; varying vec3 vFib;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvTendon=smoothstep(${TENDON_FROM},1.,tendon); vRest=position; vFib=fiber;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 tendonCol; varying float vTendon; varying vec3 vRest; varying vec3 vFib;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fibreH(){ vec3 a=dot(vFib,vFib)>.01?normalize(vFib):vec3(0,1,0); vec3 t=normalize(abs(a.y)<.9?cross(a,vec3(0,1,0)):cross(a,vec3(1,0,0))); vec3 b=cross(a,t);
  float al=dot(vRest,a); vec2 q=vec2(dot(vRest,t),dot(vRest,b))*${FIBRE_FREQ}+vec2(sin(al*40.)*.6,0.);
  return vn2(q)*.55+vn2(q*2.1+vec2(3.1,7.7))*.3+vn2(vec2(q.x*.25,al*60.))*.15; }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat fh=fibreH(); diffuseColor.rgb=mix(diffuseColor.rgb*(.86+.24*fh),tendonCol,vTendon);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-vTendon;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,vTendon);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float hb=fh*(1.-vTendon)*${FIBRE_BUMP_M}; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1);
  vec3 gr=sign(det)*(dFdx(hb)*r1+dFdy(hb)*r2); normal=normalize(abs(det)*normal-gr); }`);
  };
  return m;
}

export const frameMaterial = THREE => new THREE.MeshStandardMaterial({ roughness: 0.55, envMapIntensity: 0.5 });
export const skinMaterial = THREE => new THREE.MeshStandardMaterial({ color: anatomy.skin, roughness: 0.8, transparent: true, opacity: 0.16, depthWrite: false });
