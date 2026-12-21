// Converts the Z-up CAD render meshes in millimeters into a single Y-up GLB.
// Use the assembled STLs from the V2 render, not the print-bed orientations.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeVertices, mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const folder = process.argv[2];
if (!folder) throw Error('Pass the assembled mesh directory');
const stl = new STLLoader();
const scene = new Group();
function group(name, color, names) {
  const parts = names.map(id => {
    const data = readFileSync(folder + '/' + id + '.stl');
    const mesh = stl.parse(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
    return toCreasedNormals(mesh, 0.44);
  });
  const geo = mergeVertices(mergeGeometries(parts), 0.0001);
  geo.scale(.001, .001, .001);
  geo.rotateX(-Math.PI / 2);
  const mesh = new Mesh(geo, new MeshStandardMaterial({color}));
  mesh.name = name;
  scene.add(mesh);
  console.log(name, geo.index.count/3, 'triangles');
}
group('shell',0xff641b,[1,3,4,6,9,'band0','band1','band3','band5','band7','band9']);
group('rings',0xffead6,['band2','band4','band6','band8']);
group('feet',0xf6f6f0,[11,12]);
group('rail',0xf6f6f0,[13]);
const glb = await new GLTFExporter().parseAsync(scene,{binary:true});
mkdirSync('public',{recursive:true});
writeFileSync('public/funnel.glb',new Uint8Array(glb));
