import fs from "node:fs";
const buf = fs.readFileSync(process.argv[2]);
const len = buf.readUInt32LE(12);
const json = JSON.parse(buf.slice(20, 20 + len).toString());
console.log("meshes", json.meshes.length, "materials", json.materials.length, "images", (json.images||[]).length, "textures", (json.textures||[]).length);
for (const m of json.meshes) {
  console.log("MESH", m.name, m.primitives.length, "prims; attrs:", Object.keys(m.primitives[0].attributes).join(","));
}
for (const n of json.nodes) console.log("NODE", n.name, "mesh", n.mesh, n.translation||"", n.rotation||"", n.scale||"");
for (const [i,m] of json.materials.entries()) {
  const p = m.pbrMetallicRoughness||{};
  console.log("MAT", i, m.name, "bc", JSON.stringify(p.baseColorFactor||null), "tex", p.baseColorTexture?JSON.stringify(p.baseColorTexture):"-", "metal", p.metallicFactor, "rough", p.roughnessFactor, m.alphaMode||"", m.extensions?Object.keys(m.extensions).join(","):"");
}
for (const [i,im] of (json.images||[]).entries()) { const bv = json.bufferViews[im.bufferView]; console.log("IMG", i, im.name, im.mimeType, Math.round(bv.byteLength/1024)+"KB"); }
console.log("extensionsUsed", json.extensionsUsed);
