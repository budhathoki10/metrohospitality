"""
Metro Durbar, Tulsipur: architectural model for the website's "Discover Metro"
chapter.

    blender -b --factory-startup -P blender/build_durbar.py -- <stage> [stage...]

Stages (run in order; each saves blender/out/metro-durbar.blend):
    build    model the facade, courtyard, trees and lighting
    refs     render QA views with Cycles (blender/out/refs/*.png)
    bake     bake diffuse lighting into lightmaps (blender/out/bake/*.png)
    sprites  render tree billboards with alpha (blender/out/sprites/*.png)
    export   write the web GLB + scene.json (blender/out/web/)

Reference photographs (client, December 2026):
    assets/source/client-2026-12/durbar-facade-clouds.jpg   (front, wide lens)
    assets/source/client-2026-12/durbar-red-carpet-screenshot.png (front, porch dressed)

What is verified from the photographs and what is estimated
-----------------------------------------------------------
Verified (visible): two storeys; pale butter-yellow plaster; white pilasters,
slab fascias and window surrounds; arched white French windows and doors;
gold crest ornaments above the openings; a continuous upper balcony with
three-rail steel railings; a projecting entrance porch carrying "Metro Hall"
in maroon script, with black-and-white damask columns and door surround and
glass doors; "Durbar Hall" in script on the parapet band; "Metro Durbar" in
script letters on a steel frame above the roof; a blue roof edge; a "MINI HALL"
wing on the left with a tall gridded stair window; a wing projecting forward
on the right; grey interlocking pavers with red bands and dark inset squares;
lawns either side; young mango trees in round planters near the porch.

Estimated (not measurable from front photographs): exact dimensions (scaled
from a 1.7 m standing figure and standard door heights), building depth, the
rear and roof, the right wing's depth, the full paving layout. Camera paths
keep to the front, where the model is supported by the references.

Units: metres. Facade faces -Y. Z up.
"""
import bpy
import bmesh
import math
import os
import random
import sys
import json
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import durbar_textures as tex  # noqa: E402

OUT = os.path.join(HERE, "out")
# Large working .blend files stay out of the (OneDrive-synced) repository.
WORK = os.environ.get("DURBAR_WORK") or os.path.join(os.environ.get("LOCALAPPDATA", OUT), "metro-durbar-build")
os.makedirs(WORK, exist_ok=True)
BLEND = os.path.join(WORK, "metro-durbar.blend")
BAKED = os.path.join(WORK, "metro-durbar-baked.blend")
FONT = os.path.join(HERE, "fonts", "PinyonScript-Regular.ttf")
for d in ("", "refs", "bake", "sprites", "web", "tex"):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["build"]

# ── Key heights (metres) ──────────────────────────────────────────────────
PLINTH = 0.45
SLAB_LO, SLAB_HI = 3.90, 4.20
UPPER_TOP = 7.90
PARAPET_TOP = 8.45
CORNICE_TOP = 9.05

# Lighting: late-morning sun from the front-left (as in the red-carpet photo).
SUN_ELEV = math.radians(36)
SUN_AZ = math.radians(-38)  # rotation about Z, 0 = sun in front (-Y)

LIGHTMAP_MAX = 6.0  # irradiance encoded as sRGB(L / LIGHTMAP_MAX)


# ═════════════════════════════════════════════════════════════════════════
# Utilities
# ═════════════════════════════════════════════════════════════════════════

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def np_to_image(name, arr, alpha=False, colorspace="sRGB", save=True):
    """arr: HxWx3/4 floats in display (sRGB) space, row 0 = top."""
    import numpy as np
    h, w = arr.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=alpha)
    img.colorspace_settings.name = colorspace
    if arr.shape[2] == 3:
        arr = np.concatenate([arr, np.ones((h, w, 1))], axis=2)
    flat = np.flipud(arr).astype(np.float32).ravel()
    img.pixels.foreach_set(flat)
    if save:
        path = os.path.join(OUT, "tex", name + ".png")
        img.filepath_raw = path
        img.file_format = "PNG"
        img.save()
        img.filepath = path
    img.pack()
    return img


def new_bm():
    return bmesh.new()


def bm_box(bm, x0, x1, y0, y1, z0, z1, xf=None):
    """Axis-aligned box. xf maps local (u, d, z) -> world tuple."""
    xf = xf or (lambda u, d, z: (u, d, z))
    pts = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
           (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    v = [bm.verts.new(xf(*p)) for p in pts]
    faces = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    for f in faces:
        bm.faces.new([v[i] for i in f])
    return v


def bm_prism(bm, poly, d0, d1, xf=None, cap=True):
    """Extrude a polygon given in local (u, z) between depths d0 and d1."""
    xf = xf or (lambda u, d, z: (u, d, z))
    n = len(poly)
    a = [bm.verts.new(xf(u, d0, z)) for u, z in poly]
    b = [bm.verts.new(xf(u, d1, z)) for u, z in poly]
    if cap:
        bm.faces.new(list(reversed(a)))
        bm.faces.new(b)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([a[i], a[j], b[j], b[i]])
    return a, b


def bm_ring(bm, outer, inner, d0, d1, xf=None):
    """A frame: region between two polygons with equal vertex counts."""
    xf = xf or (lambda u, d, z: (u, d, z))
    n = len(outer)
    oa = [bm.verts.new(xf(u, d0, z)) for u, z in outer]
    ob = [bm.verts.new(xf(u, d1, z)) for u, z in outer]
    ia = [bm.verts.new(xf(u, d0, z)) for u, z in inner]
    ib = [bm.verts.new(xf(u, d1, z)) for u, z in inner]
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([oa[j], oa[i], ia[i], ia[j]])   # front
        bm.faces.new([ob[i], ob[j], ib[j], ib[i]])   # back
        bm.faces.new([oa[i], oa[j], ob[j], ob[i]])   # outer side
        bm.faces.new([ia[j], ia[i], ib[i], ib[j]])   # inner side


def bm_cylinder(bm, p0, p1, r, seg=8):
    p0, p1 = Vector(p0), Vector(p1)
    axis = (p1 - p0)
    length = axis.length
    if length < 1e-6:
        return
    z = axis.normalized()
    x = z.orthogonal().normalized()
    y = z.cross(x)
    ring0, ring1 = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        off = (x * math.cos(a) + y * math.sin(a)) * r
        ring0.append(bm.verts.new(p0 + off))
        ring1.append(bm.verts.new(p1 + off))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new([ring0[i], ring0[j], ring1[j], ring1[i]])
    bm.faces.new(list(reversed(ring0)))
    bm.faces.new(ring1)


def arch_poly(cx, z0, w, h, rise, seg=14):
    """Rectangle with a segmental arch on top, counter-clockwise in (u, z)."""
    hs = h - rise
    pts = [(cx - w / 2, z0), (cx + w / 2, z0), (cx + w / 2, z0 + hs)]
    R = (w * w / 4 + rise * rise) / (2 * rise)
    zc = z0 + hs + rise - R
    a1 = math.atan2(hs + z0 - zc, w / 2)
    for i in range(1, seg):
        a = a1 + (math.pi - 2 * a1) * i / seg
        pts.append((cx + R * math.cos(a), zc + R * math.sin(a)))
    pts.append((cx - w / 2, z0 + hs))
    return pts


def arch_top_z(w, h, rise, z0, u_off):
    """Height of the arch at horizontal offset u_off from the centre."""
    hs = h - rise
    R = (w * w / 4 + rise * rise) / (2 * rise)
    zc = z0 + hs + rise - R
    return zc + math.sqrt(max(R * R - u_off * u_off, 0))


def to_object(bm, name, mat, collection=None, smooth=False):
    me = bpy.data.meshes.new(name)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me)
    (collection or bpy.context.scene.collection).objects.link(ob)
    if mat:
        me.materials.append(mat)
    return ob


def world_box_uv(ob, tile=1.0, layer="UVMap"):
    """Triplanar-style UVs in metres / tile, for tiled albedo textures."""
    me = ob.data
    uv = me.uv_layers.get(layer) or me.uv_layers.new(name=layer)
    mw = ob.matrix_world
    for poly in me.polygons:
        n = (mw.to_3x3() @ poly.normal)
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in poly.loop_indices:
            co = mw @ me.vertices[me.loops[li].vertex_index].co
            if ax == 2:
                u, v = co.x, co.y
            elif ax == 1:
                u, v = co.x * (-1 if n.y > 0 else 1), co.z
            else:
                u, v = co.y * (1 if n.x > 0 else -1), co.z
            uv.data[li].uv = (u / tile, v / tile)


def join(objs, name):
    """Join several mesh objects (keeping all materials)."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    ob.data.name = name
    return ob


def apply_boolean(target, cutter):
    mod = target.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    try:
        mod.solver = "EXACT"
    except Exception:
        pass
    dg = bpy.context.evaluated_depsgraph_get()
    ev = target.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    old = target.data
    target.modifiers.clear()
    target.data = me
    bpy.data.meshes.remove(old)


# ═════════════════════════════════════════════════════════════════════════
# Materials
# ═════════════════════════════════════════════════════════════════════════

MATS = {}


def principled(name, rgb, rough=0.8, metal=0.0, image=None, spec=0.5, alpha_image=False, emission=None):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    lin = tex.srgb_to_linear([c / 255 for c in rgb])
    bsdf.inputs["Base Color"].default_value = (*lin, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    if image is not None:
        uvn = nt.nodes.new("ShaderNodeUVMap")
        uvn.uv_map = "UVMap"
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = image
        t.interpolation = "Linear"
        nt.links.new(uvn.outputs["UV"], t.inputs["Vector"])
        nt.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
        if alpha_image:
            nt.links.new(t.outputs["Alpha"], bsdf.inputs["Alpha"])
            if hasattr(m, "blend_method"):
                m.blend_method = "HASHED"
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*tex.srgb_to_linear([c / 255 for c in emission]), 1)
        bsdf.inputs["Emission Strength"].default_value = 0.0
    MATS[name] = m
    return m


def make_materials():
    plaster_img = np_to_image("plaster", tex.plaster())
    grass_img = np_to_image("grass", tex.grass())
    damask_img = np_to_image("damask", tex.damask())
    principled("plaster", (234, 216, 152), 0.85, image=plaster_img)
    roof_img = np_to_image("roof", tex.plaster(512, (150, 148, 142), 9))
    principled("roof", (150, 148, 142), 0.9, image=roof_img)
    principled("trim", (242, 239, 230), 0.6)
    principled("soffit", (206, 206, 202), 0.8)
    principled("plinth", (214, 210, 200), 0.6)
    principled("blue_roof", (52, 98, 170), 0.45, 0.25)
    principled("maroon", (92, 20, 30), 0.45)
    principled("gold", (200, 160, 74), 0.35, 0.9)
    principled("damask", (30, 30, 32), 0.5, image=damask_img)
    principled("porch_floor", (222, 214, 200), 0.35)
    principled("granite", (196, 192, 186), 0.5)
    principled("grass", (90, 130, 48), 0.95, image=grass_img)
    principled("soil", (88, 70, 52), 0.95)
    principled("planter", (236, 234, 228), 0.6)
    principled("curb", (190, 186, 178), 0.7)
    principled("bark", (92, 78, 62), 0.9)
    principled("terracotta", (178, 112, 64), 0.7)
    # Live (not baked) materials, rendered with physically based shading on the web.
    principled("steel", (196, 200, 204), 0.25, 1.0)
    glass = principled("glass", (22, 28, 32), 0.04, 0.0, spec=0.6)
    MATS["glass"] = glass
    leaf_img = np_to_image("leaf", tex.leaf(), alpha=True)
    leaf = principled("leaf", (60, 96, 36), 0.6, image=leaf_img, alpha_image=True)
    nt = leaf.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    if "Subsurface Weight" in bsdf.inputs:
        pass
    # Per-leaf colour variation (random per island) for natural foliage.
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    imgn = next(n for n in nt.nodes if n.type == "TEX_IMAGE")
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.62, 0.72, 0.52, 1)
    ramp.color_ramp.elements[1].color = (1.15, 1.08, 0.85, 1)
    nt.links.new(geo.outputs["Random Per Island"], ramp.inputs["Fac"])
    mix.inputs["Factor"].default_value = 1.0
    nt.links.new(imgn.outputs["Color"], mix.inputs[6])
    nt.links.new(ramp.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    # Thin-leaf translucency.
    trans = nt.nodes.new("ShaderNodeBsdfTranslucent")
    nt.links.new(mix.outputs[2], trans.inputs["Color"])
    add = nt.nodes.new("ShaderNodeMixShader")
    add.inputs["Fac"].default_value = 0.25
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    nt.links.new(bsdf.outputs["BSDF"], add.inputs[1])
    nt.links.new(trans.outputs["BSDF"], add.inputs[2])
    # Keep alpha: route through a transparent mix.
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    am = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(imgn.outputs["Alpha"], am.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], am.inputs[1])
    nt.links.new(add.outputs["Shader"], am.inputs[2])
    nt.links.new(am.outputs["Shader"], out.inputs["Surface"])


# ═════════════════════════════════════════════════════════════════════════
# Facade elements
# ═════════════════════════════════════════════════════════════════════════

class Parts:
    """Collects bmesh geometry by material so each becomes one object."""

    def __init__(self):
        self.bms = {}

    def bm(self, mat):
        if mat not in self.bms:
            self.bms[mat] = bmesh.new()
        return self.bms[mat]

    def build(self, prefix, collection=None):
        objs = []
        for mat, bm in self.bms.items():
            if len(bm.verts) == 0:
                bm.free()
                continue
            objs.append(to_object(bm, f"{prefix}_{mat}", MATS[mat], collection))
        return objs


def window(parts, cutters, xf, cx, z0, w, h, rise, kind="window", recess=0.24):
    """
    An arched French window or door: opening (cut from the wall), white
    surround moulding, frame, two glazed leaves with glazing bars, glass,
    and a gold crest above. Local coordinates: u along the facade, d inward.
    """
    # Opening cutter (slightly larger than the frame).
    op = arch_poly(cx, z0, w, h, rise)
    bm_prism(cutters, op, -0.2, recess + 0.02, xf)
    # Reveal lining (plaster): ring between opening and a tiny inset, full recess depth.
    inner_rev = arch_poly(cx, z0, w - 0.002, h - 0.001, rise)
    bm_ring(parts.bm("plaster"), op, inner_rev, 0.0, recess, xf)
    # Surround moulding on the wall face.
    sw = 0.13
    outer = arch_poly(cx, z0 - (0.0 if kind == "door" else 0.12), w + 2 * sw, h + sw + (0.0 if kind == "door" else 0.12), rise + sw * 0.6)
    surround_inner = arch_poly(cx, z0 - (0.0 if kind == "door" else 0.12) + 0.0005, w, h + (0.0 if kind == "door" else 0.12), rise)
    bm_ring(parts.bm("trim"), outer, surround_inner, -0.05, 0.0, xf)
    if kind != "door":
        # Sill
        bm_box(parts.bm("trim"), cx - w / 2 - 0.18, cx + w / 2 + 0.18, -0.09, 0.05, z0 - 0.16, z0 - 0.06, xf)
    # Frame
    ft = 0.075
    fr_out = arch_poly(cx, z0, w, h, rise)
    fr_in = arch_poly(cx, z0 + ft, w - 2 * ft, h - 2 * ft, max(rise - ft * 0.5, 0.05))
    bm_ring(parts.bm("trim"), fr_out, fr_in, recess - 0.08, recess, xf)
    # Glass
    bm_prism(parts.bm("glass"), fr_in, recess - 0.03, recess - 0.02, xf)
    # Glazing bars: centre mullion, transom at spring line, horizontal bars per leaf.
    gb = 0.035
    d0, d1 = recess - 0.06, recess - 0.035
    top_c = arch_top_z(w - 2 * ft, h - 2 * ft, max(rise - ft * 0.5, 0.05), z0 + ft, 0)
    bm_box(parts.bm("trim"), cx - 0.03, cx + 0.03, d0 - 0.01, d1, z0 + ft, top_c, xf)
    spring = z0 + h - rise
    bm_box(parts.bm("trim"), cx - w / 2 + ft, cx + w / 2 - ft, d0 - 0.01, d1, spring - 0.04, spring + 0.02, xf)
    rows = 4 if h > 2.2 else 3
    if kind == "door":
        # Solid lower panels on doors.
        bm_box(parts.bm("trim"), cx - w / 2 + ft, cx + w / 2 - ft, d0, d1 + 0.01, z0 + ft, z0 + 0.75, xf)
        lo = z0 + 0.75
    else:
        lo = z0 + ft
    for k in range(1, rows):
        z = lo + (spring - lo) * k / rows
        bm_box(parts.bm("trim"), cx - w / 2 + ft, cx + w / 2 - ft, d0, d1, z - gb / 2, z + gb / 2, xf)
    for side in (-1, 1):
        u = cx + side * (w / 4)
        bm_box(parts.bm("trim"), u - gb / 2, u + gb / 2, d0, d1, lo, spring, xf)
        # Fanlight radial bar
        top = arch_top_z(w - 2 * ft, h - 2 * ft, max(rise - ft * 0.5, 0.05), z0 + ft, side * (w / 4))
        bm_box(parts.bm("trim"), u - gb / 2, u + gb / 2, d0, d1, spring, top, xf)
    # Gold crest above the opening.
    crest(parts.bm("gold"), xf, cx, z0 + h + (0.32 if kind != "door" else 0.34), 0.95)


def crest(bm, xf, cx, z, width):
    """Gold acanthus-like crest: a fan of lobes over a scrolled base."""
    pts = []
    n = 40
    for i in range(n + 1):
        t = i / n
        a = math.pi * t
        lobe = 1 + 0.18 * math.cos(9 * a)
        r = 0.5 * width * lobe
        pts.append((cx - math.cos(a) * r, z + math.sin(a) * r * 0.32))
    pts.append((cx + width * 0.58, z - 0.03))
    pts.append((cx + width * 0.62, z - 0.07))
    pts.append((cx - width * 0.62, z - 0.07))
    pts.append((cx - width * 0.58, z - 0.03))
    # Polygon must be simple and CCW: build lower edge first.
    poly = [(cx - width * 0.62, z - 0.07), (cx + width * 0.62, z - 0.07), (cx + width * 0.58, z - 0.03)]
    for i in range(n + 1):
        t = 1 - i / n
        a = math.pi * t
        lobe = 1 + 0.18 * math.cos(9 * a)
        r = 0.5 * width * lobe
        poly.append((cx - math.cos(a) * r, z + math.sin(a) * r * 0.32))
    poly.append((cx - width * 0.58, z - 0.03))
    bm_prism(bm, poly, -0.07, 0.0, xf)


def pilaster(parts, xf, u, z0, z1, w=0.48):
    bm_box(parts.bm("trim"), u - w / 2, u + w / 2, -0.07, 0.0, z0, z1, xf)
    bm_box(parts.bm("trim"), u - w / 2 - 0.05, u + w / 2 + 0.05, -0.1, 0.0, z1 - 0.18, z1, xf)  # capital
    bm_box(parts.bm("trim"), u - w / 2 - 0.04, u + w / 2 + 0.04, -0.1, 0.0, z0, z0 + 0.2, xf)  # base


def railing(bm, pts, base_z, height=1.05):
    """Steel balcony railing along a polyline in world (x, y)."""
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        length = math.hypot(x1 - x0, y1 - y0)
        n = max(1, round(length / 1.5))
        for i in range(n + 1):
            t = i / n
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            bm_cylinder(bm, (x, y, base_z), (x, y, base_z + height), 0.024, 8)
        for hz, r in ((0.36, 0.016), (0.70, 0.016), (height, 0.03)):
            bm_cylinder(bm, (x0, y0, base_z + hz), (x1, y1, base_z + hz), r, 8)


def text_mesh(body, size, font_path, extrude, name, bold_offset=0.0):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.font = bpy.data.fonts.load(font_path, check_existing=True)
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = 0.004
    cu.offset = bold_offset
    cu.align_x = "CENTER"
    cu.align_y = "BOTTOM_BASELINE"
    cu.resolution_u = 6
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    bpy.data.curves.remove(cu)
    mob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(mob)
    return mob


def place_text(body, size, font, extrude, name, loc, mat, rot=(math.pi / 2, 0, 0), bold=0.0, stretch=1.0):
    ob = text_mesh(body, size, font, extrude, name, bold)
    ob.scale = (stretch, 1, 1)
    ob.rotation_euler = rot
    ob.location = loc
    bpy.context.view_layer.update()
    ob.data.transform(ob.matrix_world)
    ob.matrix_world = Matrix.Identity(4)
    ob.data.materials.append(MATS[mat])
    return ob


# ═════════════════════════════════════════════════════════════════════════
# Building
# ═════════════════════════════════════════════════════════════════════════

FRONT = lambda u, d, z: (u, d, z)  # main facade, plane y = 0, faces -Y  # noqa: E731
WING_SIDE = lambda u, d, z: (17.0 + d, -u, z)  # right wing, plane x = 17, faces -X  # noqa: E731
WING_FRONT = lambda u, d, z: (u, -10.0 + d, z)  # right wing front, plane y = -10  # noqa: E731


def build_building():
    parts = Parts()
    cut_main = bmesh.new()
    cut_wing = bmesh.new()

    # ── Masses ────────────────────────────────────────────────────────────
    mass = bmesh.new()
    bm_box(mass, -28.0, 17.0, 0.0, 15.0, PLINTH, PARAPET_TOP)
    mass_ob = to_object(mass, "Mass_Main", MATS["plaster"])
    wing = bmesh.new()
    bm_box(wing, 17.0, 28.0, -10.0, 15.0, PLINTH, PARAPET_TOP)
    wing_ob = to_object(wing, "Mass_Wing", MATS["plaster"])

    # Plinth band (tile), all round the front.
    bm_box(parts.bm("plinth"), -28.1, 17.0, -0.08, 0.2, 0.0, PLINTH)
    bm_box(parts.bm("plinth"), 16.92, 28.1, -10.08, 0.2, 0.0, PLINTH)

    # ── Slab / balcony (continuous, wraps onto the wing side) ─────────────
    BAL = 1.8
    bm_box(parts.bm("trim"), -28.2, 17.0, -BAL, 0.0, SLAB_LO + 0.12, SLAB_HI + 0.05)
    bm_box(parts.bm("soffit"), -28.2, 17.0, -BAL, 0.0, SLAB_LO, SLAB_LO + 0.12)
    bm_box(parts.bm("trim"), 17.0 - BAL, 17.0, -10.2, -BAL, SLAB_LO + 0.12, SLAB_HI + 0.05)
    bm_box(parts.bm("soffit"), 17.0 - BAL, 17.0, -10.2, -BAL, SLAB_LO, SLAB_LO + 0.12)
    # Wing front slab band.
    bm_box(parts.bm("trim"), 17.0 - BAL, 28.2, -10.2, -10.0, SLAB_LO, SLAB_HI + 0.05)

    # ── Parapet band and blue roof edge ───────────────────────────────────
    for (x0, x1, y0, y1) in ((-28.3, 17.0, -0.12, 0.0), (17.0, 28.3, -10.12, -10.0)):
        bm_box(parts.bm("trim"), x0, x1, y0, y1, UPPER_TOP, PARAPET_TOP)
    bm_box(parts.bm("trim"), 16.88, 17.0, -10.12, 0.0, UPPER_TOP, PARAPET_TOP)
    # Blue roof edge: a sloped band projecting from the parapet top.
    def cornice(x0, x1, y_face, outward, xf_axis="x"):
        bm = parts.bm("blue_roof")
        proj = 0.55
        if xf_axis == "x":
            a = [bm.verts.new(p) for p in ((x0, y_face, PARAPET_TOP), (x1, y_face, PARAPET_TOP),
                                            (x1, y_face + outward * proj, PARAPET_TOP + 0.02), (x0, y_face + outward * proj, PARAPET_TOP + 0.02))]
            b = [bm.verts.new(p) for p in ((x0, y_face + outward * (proj - 0.12), CORNICE_TOP), (x1, y_face + outward * (proj - 0.12), CORNICE_TOP))]
        bm.faces.new([a[0], a[1], a[2], a[3]])
        bm.faces.new([a[3], a[2], b[1], b[0]])
        bm.faces.new([a[0], b[0], b[1], a[1]])
        bm.faces.new([a[0], a[3], b[0]])
        bm.faces.new([a[1], b[1], a[2]])
    cornice(-28.4, 16.9, -0.12, -1)
    cornice(17.0, 28.4, -10.12, -1)
    # Wing side roof edge (deep overhang along x = 17).
    bm = parts.bm("blue_roof")
    v = [bm.verts.new(p) for p in ((17.0, -10.7, PARAPET_TOP), (17.0, 0.0, PARAPET_TOP), (16.2, 0.0, PARAPET_TOP + 0.1), (16.2, -10.7, PARAPET_TOP + 0.1),
                                    (17.6, -10.7, CORNICE_TOP + 0.1), (17.6, 0.0, CORNICE_TOP + 0.1))]
    bm.faces.new([v[0], v[1], v[2], v[3]])
    bm.faces.new([v[3], v[2], v[5], v[4]])
    bm.faces.new([v[0], v[4], v[5], v[1]])
    bm.faces.new([v[0], v[3], v[4]])
    bm.faces.new([v[1], v[5], v[2]])
    bm_box(parts.bm("soffit"), 16.2, 17.0, -10.7, 0.0, PARAPET_TOP - 0.05, PARAPET_TOP)
    # Flat roof surface.
    bm_box(parts.bm("roof"), -28.0, 17.0, 0.0, 15.0, PARAPET_TOP - 0.2, PARAPET_TOP - 0.1)
    bm_box(parts.bm("roof"), 17.0, 28.0, -10.0, 15.0, PARAPET_TOP - 0.2, PARAPET_TOP - 0.1)

    # ── Main facade openings ──────────────────────────────────────────────
    up_x = [-14.9, -10.8, -6.6, -3.6, -1.2, 1.2, 3.6, 6.6, 10.8, 14.9, -20.5]
    for x in up_x:
        window(parts, cut_main, FRONT, x, SLAB_HI + 0.3, 1.3 if abs(x) < 4 else 1.4, 2.45, 0.42)
    for x in (-14.9, -10.8, -6.6, 6.6, 10.8, 14.9, -20.5):
        window(parts, cut_main, FRONT, x, PLINTH, 1.45, 2.75, 0.48, kind="door")
    # Tall gridded stair window (MINI HALL wing).
    gx0, gx1, gz0, gz1 = -26.4, -23.6, PLINTH + 0.4, UPPER_TOP - 0.3
    bm_prism(cut_main, [(gx0, gz0), (gx1, gz0), (gx1, gz1), (gx0, gz1)], -0.2, 0.26)
    bm_prism(parts.bm("glass"), [(gx0, gz0), (gx1, gz0), (gx1, gz1), (gx0, gz1)], 0.2, 0.22)
    for i in range(7):
        x = gx0 + (gx1 - gx0) * i / 6
        bm_box(parts.bm("trim"), x - 0.035, x + 0.035, 0.14, 0.2, gz0, gz1)
    k = 0
    z = gz0
    while z <= gz1 + 1e-3:
        bm_box(parts.bm("trim"), gx0, gx1, 0.14, 0.2, z - 0.035, z + 0.035)
        z += 0.62
        k += 1
    bm_ring(parts.bm("trim"), [(gx0 - 0.16, gz0 - 0.16), (gx1 + 0.16, gz0 - 0.16), (gx1 + 0.16, gz1 + 0.16), (gx0 - 0.16, gz1 + 0.16)],
            [(gx0, gz0), (gx1, gz0), (gx1, gz1), (gx0, gz1)], -0.05, 0.0)

    # Pilasters between bays, both storeys.
    for u in (-17.0, -12.85, -8.7, 8.7, 12.85, 16.75, -22.2, -27.8):
        pilaster(parts, FRONT, u, PLINTH, SLAB_LO)
        pilaster(parts, FRONT, u, SLAB_HI, UPPER_TOP)
    for u in (-4.95, 4.95):
        pilaster(parts, FRONT, u, SLAB_HI, UPPER_TOP)

    # ── Entrance: damask surround, glass doors ───────────────────────────
    door_w, door_h = 3.0, 2.8
    bm_prism(cut_main, [(-door_w / 2 - 1.0, PLINTH), (door_w / 2 + 1.0, PLINTH), (door_w / 2 + 1.0, SLAB_LO), (-door_w / 2 - 1.0, SLAB_LO)], -0.2, 0.12)
    for side in (-1, 1):
        x0 = side * (door_w / 2)
        x1 = side * (door_w / 2 + 1.0)
        bm_box(parts.bm("damask"), min(x0, x1), max(x0, x1), 0.0, 0.12, PLINTH, SLAB_LO)
    bm_box(parts.bm("damask"), -door_w / 2, door_w / 2, 0.0, 0.12, PLINTH + door_h, SLAB_LO)
    bm_box(parts.bm("glass"), -door_w / 2, door_w / 2, 0.08, 0.1, PLINTH, PLINTH + door_h)
    for x in (-door_w / 2, -0.03, door_w / 2 - 0.06):
        bm_box(parts.bm("steel"), x, x + 0.06, 0.04, 0.1, PLINTH, PLINTH + door_h)
    bm_box(parts.bm("steel"), -door_w / 2, door_w / 2, 0.04, 0.1, PLINTH + door_h - 0.06, PLINTH + door_h)
    # Gold trim line around the damask surround.
    for side in (-1, 1):
        x = side * (door_w / 2 + 1.0)
        bm_box(parts.bm("gold"), x - 0.03, x + 0.03, -0.02, 0.0, PLINTH, SLAB_LO)

    # ── Porch ─────────────────────────────────────────────────────────────
    PW, PD = 4.65, 4.4
    bm_box(parts.bm("porch_floor"), -PW, PW, -PD, 0.0, 0.0, PLINTH)
    for i, z in enumerate((PLINTH - 0.15, PLINTH - 0.3)):
        e = 0.42 * (i + 1)
        bm_box(parts.bm("granite"), -PW - 0.3, PW + 0.3, -PD - e, -PD - e + 0.42, 0.0, z)
    # Columns: damask faces on a white base and capital.
    for side in (-1, 1):
        cx = side * (PW - 0.4)
        cy = -PD + 0.42
        bm_box(parts.bm("damask"), cx - 0.33, cx + 0.33, cy - 0.33, cy + 0.33, PLINTH + 0.25, SLAB_LO - 0.2)
        bm_box(parts.bm("trim"), cx - 0.4, cx + 0.4, cy - 0.4, cy + 0.4, PLINTH, PLINTH + 0.25)
        bm_box(parts.bm("trim"), cx - 0.38, cx + 0.38, cy - 0.38, cy + 0.38, SLAB_LO - 0.2, SLAB_LO)
        for sx in (-1, 1):
            for sy in (-1, 1):
                bm_box(parts.bm("gold"), cx + sx * 0.335 - 0.02, cx + sx * 0.335 + 0.02, cy + sy * 0.335 - 0.02, cy + sy * 0.335 + 0.02,
                       PLINTH + 0.25, SLAB_LO - 0.2)
    # Porch canopy: deep fascia carrying the "Metro Hall" letters.
    bm_box(parts.bm("trim"), -PW - 0.15, PW + 0.15, -PD - 0.15, -BAL, SLAB_LO - 0.12, SLAB_HI + 0.4)
    bm_box(parts.bm("soffit"), -PW - 0.1, PW + 0.1, -PD - 0.1, -BAL, SLAB_LO - 0.14, SLAB_LO - 0.12)
    bm_box(parts.bm("soffit"), -PW - 0.16, PW + 0.16, -PD - 0.16, -PD - 0.14, SLAB_LO - 0.12, SLAB_LO + 0.08)
    # Downlights in the porch soffit.
    for x in (-2.5, 0, 2.5):
        for y in (-1.2, -3.1):
            bm_cylinder(parts.bm("trim"), (x, y, SLAB_LO - 0.15), (x, y, SLAB_LO - 0.13), 0.12, 16)

    # ── Right wing faces ──────────────────────────────────────────────────
    for u in (1.6, 4.6, 7.8):  # along -y from y=0
        window(parts, cut_wing, WING_SIDE, u, SLAB_HI + 0.3, 1.4, 2.45, 0.42)
        window(parts, cut_wing, WING_SIDE, u, PLINTH, 1.45, 2.75, 0.48, kind="door")
    for u in (19.5, 23.0, 26.3):
        window(parts, cut_wing, WING_FRONT, u, SLAB_HI + 0.3, 1.4, 2.45, 0.42)
        window(parts, cut_wing, WING_FRONT, u, PLINTH, 1.45, 2.75, 0.48)
    for u in (0.1, 9.9):
        pilaster(parts, WING_SIDE, u, PLINTH, SLAB_LO)
        pilaster(parts, WING_SIDE, u, SLAB_HI, UPPER_TOP)
    for u in (17.3, 21.2, 24.7, 27.8):
        pilaster(parts, WING_FRONT, u, PLINTH, SLAB_LO)
        pilaster(parts, WING_FRONT, u, SLAB_HI, UPPER_TOP)

    # Cut openings.
    cut_main_ob = to_object(cut_main, "cut_main", None)
    cut_wing_ob = to_object(cut_wing, "cut_wing", None)
    apply_boolean(mass_ob, cut_main_ob)
    apply_boolean(wing_ob, cut_wing_ob)
    bpy.data.objects.remove(cut_main_ob)
    bpy.data.objects.remove(cut_wing_ob)

    objs = parts.build("Durbar") + [mass_ob, wing_ob]

    # ── Railings (live steel) ─────────────────────────────────────────────
    rail = bmesh.new()
    railing(rail, [(-28.1, -BAL + 0.06), (-PW - 0.08, -BAL + 0.06), (-PW - 0.08, -PD - 0.08), (PW + 0.08, -PD - 0.08),
                   (PW + 0.08, -BAL + 0.06), (17.0 - BAL + 0.06, -BAL + 0.06), (17.0 - BAL + 0.06, -10.1)], SLAB_HI + 0.05)
    objs.append(to_object(rail, "Durbar_railings", MATS["steel"], smooth=True))

    # ── Lettering ─────────────────────────────────────────────────────────
    letters = []
    letters.append(place_text("Metro Hall", 1.05, FONT, 0.05, "Sign_MetroHall", (0, -PD - 0.2, SLAB_LO + 0.06), "maroon", bold=0.016, stretch=1.45))
    letters.append(place_text("Durbar Hall", 0.62, FONT, 0.04, "Sign_DurbarHall", (0, -0.17, UPPER_TOP + 0.1), "maroon", bold=0.012, stretch=1.45))
    letters.append(place_text("Metro Durbar", 1.75, FONT, 0.07, "Sign_MetroDurbar", (0, 0.35, CORNICE_TOP + 0.35), "maroon", bold=0.024, stretch=1.45))
    letters.append(place_text("MINI HALL", 0.42, os.path.join(os.environ.get("WINDIR", "C:/Windows"), "Fonts", "arialbd.ttf"), 0.04,
                              "Sign_MiniHall", (-24.9, -BAL - 0.05, SLAB_LO + 0.02), "maroon"))
    objs.extend(letters)
    # Steel frame carrying the rooftop letters.
    fr = bmesh.new()
    for x in (-5.6, 5.6):
        bm_cylinder(fr, (x, 0.5, CORNICE_TOP), (x, 0.5, CORNICE_TOP + 2.3), 0.035)
    for z in (CORNICE_TOP + 0.3, CORNICE_TOP + 2.25):
        bm_cylinder(fr, (-5.7, 0.5, z), (5.7, 0.5, z), 0.03)
    objs.append(to_object(fr, "Durbar_frame", MATS["steel"], smooth=True))
    return objs


# ═════════════════════════════════════════════════════════════════════════
# Ground
# ═════════════════════════════════════════════════════════════════════════

GROUND = dict(x0=-32.0, x1=32.0, y0=-26.0, y1=0.0)
PPM = 64  # paving texture pixels per metre


def paving_layout():
    """Red bands and dark insets, in texture metres (x from x0, y from the front edge y0)."""
    g = GROUND
    W = g["x1"] - g["x0"]
    D = g["y1"] - g["y0"]
    L = []
    def R(kind, x0, y0, x1, y1):
        L.append((kind, x0 - g["x0"], y0 - g["y0"], x1 - g["x0"], y1 - g["y0"]))
    band = 0.44
    # Long band along the building front and a band at the porch steps.
    R("red", g["x0"], -6.2 - band, g["x1"], -6.2)
    # Central walkway framed by red bands.
    for x in (-5.2, 5.2):
        R("red", x - band / 2, g["y0"], x + band / 2, -6.2)
    # Cross bands every ~5 m along the walkway.
    for y in (-11.5, -16.8, -22.1):
        R("red", -5.2, y - band / 2, 5.2, y + band / 2)
    # Large framed squares with dark centres, as seen in the courtyard photos.
    for cx, cy in ((-2.6, -9.0), (2.6, -9.0), (-2.6, -14.2), (2.6, -14.2), (-2.6, -19.4), (2.6, -19.4),
                   (-10.5, -3.0), (10.5, -3.0), (-17.5, -3.0), (-24.5, -3.0)):
        s = 1.05
        R("red", cx - s, cy - s, cx + s, cy + s)
        R("dark", cx - s + band, cy - s + band, cx + s - band, cy + s - band)
    return L, W, D


def build_ground():
    import numpy as np
    layout, W, D = paving_layout()
    pav = tex.paving(W, D, PPM, layout)
    pav_img = np_to_image("paving", pav)
    principled("paving", (170, 168, 162), 0.85, image=pav_img)
    g = GROUND
    objs = []

    def plane(bm, x0, x1, y0, y1, z):
        v = [bm.verts.new(p) for p in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))]
        bm.faces.new(v)

    # Paved courtyard (full rectangle; lawns sit on top).
    bm = bmesh.new()
    plane(bm, g["x0"], g["x1"], g["y0"], g["y1"], 0.0)
    pv = to_object(bm, "Ground_paving", MATS["paving"])
    uv = pv.data.uv_layers.new(name="UVMap")
    for li, loop in enumerate(pv.data.loops):
        co = pv.data.vertices[loop.vertex_index].co
        uv.data[li].uv = ((co.x - g["x0"]) / W, (co.y - g["y0"]) / D)
    objs.append(pv)

    # Lawns either side of the walkway, with low curbs.
    lawn = bmesh.new()
    curb = bmesh.new()
    for x0, x1 in ((g["x0"], -5.7), (5.7, g["x1"])):
        y0, y1 = g["y0"], -7.1
        bm_box(lawn, x0, x1, y0, y1, 0.0, 0.06)
        bm_box(curb, x0 - 0.0, x1, y1, y1 + 0.12, 0.0, 0.1)
        xi = x1 if x0 < 0 else x0
        bm_box(curb, xi - 0.06, xi + 0.06, y0, y1 + 0.12, 0.0, 0.1)
    lawn_ob = to_object(lawn, "Ground_lawn", MATS["grass"])
    world_box_uv(lawn_ob, tile=4.0)
    objs.append(lawn_ob)
    objs.append(to_object(curb, "Ground_curb", MATS["curb"]))

    # Round tree planters with white rims near the porch.
    pl = bmesh.new()
    soil = bmesh.new()
    for (x, y) in TREE_SPOTS[:2]:
        seg = 32
        ring_o = [(x + 1.15 * math.cos(2 * math.pi * i / seg), y + 1.15 * math.sin(2 * math.pi * i / seg)) for i in range(seg)]
        ring_i = [(x + 0.98 * math.cos(2 * math.pi * i / seg), y + 0.98 * math.sin(2 * math.pi * i / seg)) for i in range(seg)]
        top = [pl.verts.new((p[0], p[1], 0.38)) for p in ring_o]
        topi = [pl.verts.new((p[0], p[1], 0.38)) for p in ring_i]
        bot = [pl.verts.new((p[0], p[1], 0.0)) for p in ring_o]
        for i in range(seg):
            j = (i + 1) % seg
            pl.faces.new([bot[i], bot[j], top[j], top[i]])
            pl.faces.new([top[i], top[j], topi[j], topi[i]])
        sv = [soil.verts.new((p[0], p[1], 0.3)) for p in ring_i]
        soil.faces.new(sv)
    objs.append(to_object(pl, "Ground_planters", MATS["planter"]))
    objs.append(to_object(soil, "Ground_soil", MATS["soil"]))

    # Terracotta pots with small palms at the porch steps (as on the day of the red-carpet photo they are moved; keep two).
    pots = bmesh.new()
    for x in (-5.4, 5.4):
        bm_cylinder(pots, (x, -5.0, 0.0), (x, -5.0, 0.55), 0.3, 16)
    objs.append(to_object(pots, "Ground_pots", MATS["terracotta"], smooth=True))
    return objs


def build_far_ground():
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in ((-160, -160, -0.02), (160, -160, -0.02), (160, 160, -0.02), (-160, 160, -0.02))]
    bm.faces.new(v)
    ob = to_object(bm, "Far_ground", MATS["grass"])
    world_box_uv(ob, tile=4.0)
    return ob


# ═════════════════════════════════════════════════════════════════════════
# Trees (young mango trees, as in the photographs)
# ═════════════════════════════════════════════════════════════════════════

TREE_SPOTS = [(-7.6, -4.9), (7.8, -4.6)]
SHRUB_SPOTS = [(-12.5, -14.0), (12.8, -15.5), (-20.0, -20.0), (20.5, -11.0)]


def make_tree(name, base, height, crown, seed, leaves_per_tip=55, trunk_h=0.42):
    rnd = random.Random(seed)
    curve = bpy.data.curves.new(name + "_wood", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 1.0
    curve.bevel_resolution = 2
    curve.use_fill_caps = True
    tips = []

    def branch(p, d, length, radius, depth):
        pts = [p]
        q = Vector(p)
        segs = 4
        for i in range(segs):
            d = (d + Vector((rnd.uniform(-0.25, 0.25), rnd.uniform(-0.25, 0.25), rnd.uniform(-0.05, 0.2)))).normalized()
            q = q + d * (length / segs)
            pts.append(q.copy())
        sp = curve.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for i, pt in enumerate(pts):
            t = i / (len(pts) - 1)
            sp.points[i].co = (*pt, 1)
            sp.points[i].radius = radius * (1 - 0.55 * t)
        end = pts[-1]
        if depth == 0:
            tips.append((end, d))
            return
        n = rnd.choice((2, 3)) if depth > 1 else rnd.choice((2, 3, 3))
        for k in range(n):
            ang = 2 * math.pi * k / n + rnd.uniform(-0.6, 0.6)
            spread = 0.75 if depth >= 2 else 0.95
            nd = (d * 0.8 + Vector((math.cos(ang) * spread, math.sin(ang) * spread, rnd.uniform(0.0, 0.5)))).normalized()
            branch(end, nd, length * rnd.uniform(0.62, 0.78), radius * 0.6, depth - 1)
        # Small side twigs with leaves along the way.
        if depth <= 2:
            for _ in range(2):
                mid = pts[rnd.randint(1, len(pts) - 2)]
                sd = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0.0, 0.6))).normalized()
                tips.append((mid + sd * 0.3, sd))

    base_v = Vector((*base, 0.3))
    trunk_len = height * trunk_h
    branch(base_v, Vector((rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), 1)).normalized(), trunk_len, height * 0.017, 0)
    tips.clear()
    # Trunk drawn above; main limbs start at the trunk top.
    top = base_v + Vector((0, 0, trunk_len))
    for k in range(4):
        ang = 2 * math.pi * k / 4 + rnd.uniform(-0.4, 0.4)
        d = Vector((math.cos(ang) * 0.55, math.sin(ang) * 0.55, 1)).normalized()
        branch(top, d, (height - trunk_len) * 0.42, height * 0.013, 3)
    # Lime-washed trunk base, as on the trees in the courtyard.
    if height > 5:
        wash = bmesh.new()
        bm_cylinder(wash, (base[0], base[1], 0.28), (base[0], base[1], 1.25), height * 0.0175 * 1.08, 14)
        wob = to_object(wash, name + "_wash", MATS["planter"], smooth=True)
        wob["group"] = "trees"
    wood = bpy.data.objects.new(name + "_wood", curve)
    bpy.context.scene.collection.objects.link(wood)
    wood.data.materials.append(MATS["bark"])

    # Leaves: clusters of lanceolate leaf cards at the twig tips.
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    centre = base_v + Vector((0, 0, trunk_len + (height - trunk_len) * 0.55))
    for (p, d) in tips:
        for _ in range(leaves_per_tip):
            off = Vector((rnd.gauss(0, 0.55), rnd.gauss(0, 0.55), rnd.gauss(0, 0.38)))
            c = p + off
            # Keep the crown rounded.
            rel = c - centre
            lim = Vector((crown, crown, (height - trunk_len) * 0.62))
            if (rel.x / lim.x) ** 2 + (rel.y / lim.y) ** 2 + (rel.z / lim.z) ** 2 > 1.3:
                continue
            L = rnd.uniform(0.2, 0.3)
            Wd = L * 0.3
            ld = (Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.9, 0.2)))).normalized()
            side = ld.cross(Vector((0, 0, 1)))
            if side.length < 1e-3:
                side = Vector((1, 0, 0))
            side.normalize()
            side = (side + Vector((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3)))).normalized()
            q = [c - side * Wd / 2, c + side * Wd / 2, c + side * Wd / 2 + ld * L, c - side * Wd / 2 + ld * L]
            verts = [bm.verts.new(v) for v in q]
            f = bm.faces.new(verts)
            for loop, uvv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
                loop[uvl].uv = uvv
    leaves = to_object(bm, name + "_leaves", MATS["leaf"])
    return [wood, leaves]


# ═════════════════════════════════════════════════════════════════════════
# World, sun, cameras
# ═════════════════════════════════════════════════════════════════════════

def sun_dir():
    # Direction the light travels (from sun to ground).
    x = math.sin(SUN_AZ) * math.cos(SUN_ELEV)
    y = -math.cos(SUN_AZ) * math.cos(SUN_ELEV)
    z = math.sin(SUN_ELEV)
    return -Vector((x, y, z))


def build_world():
    w = bpy.data.worlds.new("Sky")
    bpy.context.scene.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    bg = nt.nodes.get("Background") or nt.nodes.new("ShaderNodeBackground")
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "MULTIPLE_SCATTERING"
    sky.sun_disc = False
    sky.sun_elevation = SUN_ELEV
    sky.sun_rotation = math.pi + SUN_AZ
    sky.altitude = 300
    sky.air_density = 1.0
    sky.aerosol_density = 0.5
    sky.ozone_density = 1.4
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 0.16
    out = nt.nodes.get("World Output") or nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    sun = bpy.data.lights.new("Sun", "SUN")
    sun.energy = 6.5
    sun.angle = math.radians(0.8)
    sun.color = (1.0, 0.96, 0.9)
    so = bpy.data.objects.new("Sun", sun)
    bpy.context.scene.collection.objects.link(so)
    d = sun_dir()
    so.rotation_euler = (-d).to_track_quat("Z", "Y").to_euler()


CAMERAS = {
    # name: (location, target, lens mm, sensor width)
    "overview": ((-30.0, -50.0, 16.0), (2.0, -2.0, 4.0), 30, 36),
    "approach": ((-9.0, -34.0, 9.0), (0.5, -2.0, 4.2), 30, 36),
    "front_wide": ((0.0, -31.0, 1.7), (0.0, 0.0, 5.0), 16, 36),
    "match_carpet": ((0.0, -21.5, 3.1), (0.0, -1.0, 4.6), 26, 36),
    "porch": ((4.5, -13.0, 1.7), (0.0, -3.0, 3.2), 28, 36),
}


def add_camera(name, loc, tgt, lens, sensor=36):
    cam = bpy.data.cameras.new(name)
    cam.lens = lens
    cam.sensor_width = sensor
    cam.clip_end = 600
    ob = bpy.data.objects.new("Cam_" + name, cam)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector(tgt) - Vector(loc)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return ob


def setup_render(samples=256, w=1600, h=900):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == "OPTIX"
    sc.cycles.device = "GPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Medium High Contrast"
    except Exception as e:
        print("view transform", e)
    sc.view_settings.exposure = 0.35
    sc.render.image_settings.file_format = "PNG"


# ═════════════════════════════════════════════════════════════════════════
# Stages
# ═════════════════════════════════════════════════════════════════════════

def stage_build():
    reset()
    make_materials()
    building = build_building()
    for ob in building:
        world_box_uv(ob, tile=0.7 if ob.name.endswith("damask") else 2.0)
        if not ob.data.materials:
            ob.data.materials.append(MATS["plaster"])
    ground = build_ground()
    far = build_far_ground()
    trees = []
    for i, (x, y) in enumerate(TREE_SPOTS):
        trees += make_tree(f"Tree{i}", (x, y), 7.6 + i * 0.5, 2.9, 41 + i * 7, leaves_per_tip=95, trunk_h=0.3)
    for i, (x, y) in enumerate(SHRUB_SPOTS):
        trees += make_tree(f"Shrub{i}", (x, y), 2.4 + (i % 2) * 0.6, 0.9, 91 + i * 5, leaves_per_tip=70, trunk_h=0.22)
    build_world()
    for name, (loc, tgt, lens, sensor) in CAMERAS.items():
        add_camera(name, loc, tgt, lens, sensor)
    # Collections for the later stages.
    tag = {"bake_building": building, "bake_ground": ground, "far": [far], "trees": trees}
    for k, objs in tag.items():
        for o in objs:
            o["group"] = k
    for o in building:
        if o.data.materials and o.data.materials[0].name in ("glass", "steel"):
            o["group"] = "live"
    setup_render()
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
    print("BUILD OK", len(building), "building objects")


def stage_refs():
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    setup_render(samples=192, w=1600, h=900)
    sc = bpy.context.scene
    for name in CAMERAS:
        cam = bpy.data.objects["Cam_" + name]
        sc.camera = cam
        if name == "match_carpet":
            sc.render.resolution_x, sc.render.resolution_y = 923, 1228
        else:
            sc.render.resolution_x, sc.render.resolution_y = 1600, 900
        sc.render.filepath = os.path.join(OUT, "refs", name + ".png")
        bpy.ops.render.render(write_still=True)
        print("REF", name)


def lightmap_uv_building(ob, size):
    me = ob.data
    if "Lightmap" not in me.uv_layers:
        me.uv_layers.new(name="Lightmap")
    me.uv_layers.active = me.uv_layers["Lightmap"]
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0, area_weight=0.0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    # Shrink islands nobody looks at closely (roof tops, undersides, backs).
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv["Lightmap"]
    for f in bm.faces:
        n = f.normal
        c = f.calc_center_median()
        shrink = 1.0
        if n.z > 0.9 and c.z > 7.5:
            shrink = 0.35
        elif n.z < -0.9:
            shrink = 0.5
        elif n.y > 0.9 and c.y > 1.0:
            shrink = 0.2  # rear-facing
        if shrink != 1.0:
            cu = Vector((0, 0))
            for l in f.loops:
                cu += l[uv].uv
            cu /= len(f.loops)
            for l in f.loops:
                l[uv].uv = cu + (l[uv].uv - cu) * shrink
    bm.to_mesh(me)
    bm.free()
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    try:
        bpy.ops.uv.pack_islands(rotate=True, margin_method="FRACTION", margin=4.0 / size)
    except TypeError:
        bpy.ops.uv.pack_islands(rotate=True, margin=4.0 / size)
    bpy.ops.object.mode_set(mode="OBJECT")


def stage_bake():
    import numpy as np
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    setup_render(samples=640)
    sc = bpy.context.scene
    sc.cycles.use_denoising = False
    sc.render.bake.use_pass_direct = True
    sc.render.bake.use_pass_indirect = True
    sc.render.bake.use_pass_color = False
    sc.render.bake.margin = 12
    sc.render.bake.margin_type = "EXTEND"

    groups = {
        "building": (4096, 4096),
        "ground": (4096, 2048),
    }
    # Boolean cuts can leave empty material slots: give them plaster.
    for o in bpy.data.objects:
        if o.type == "MESH":
            for slot in o.material_slots:
                if slot.material is None:
                    slot.material = bpy.data.materials["plaster"]
    # Join each group into one mesh so it gets one lightmap.
    for g in groups:
        objs = [o for o in bpy.data.objects if o.get("group") == "bake_" + g and o.type == "MESH"]
        ob = join(objs, "Bake_" + g)
        ob["group"] = "bake_" + g

    meta = {}
    for g, (W, H) in groups.items():
        ob = bpy.data.objects["Bake_" + g]
        if g == "building":
            lightmap_uv_building(ob, W)
        else:
            me = ob.data
            lm = me.uv_layers.get("Lightmap") or me.uv_layers.new(name="Lightmap")
            G = GROUND
            for li, loop in enumerate(me.loops):
                co = me.vertices[loop.vertex_index].co
                lm.data[li].uv = ((co.x - G["x0"]) / (G["x1"] - G["x0"]), (co.y - G["y0"]) / (G["y1"] - G["y0"]))
        me = ob.data
        me.uv_layers.active = me.uv_layers["Lightmap"]
        img = bpy.data.images.new("LM_" + g, W, H, float_buffer=True, alpha=False)
        for slot in ob.material_slots:
            m = slot.material
            nt = m.node_tree
            node = nt.nodes.get("BAKE_TARGET") or nt.nodes.new("ShaderNodeTexImage")
            node.name = "BAKE_TARGET"
            node.image = img
            nt.nodes.active = node
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        print("BAKING", g, W, H)
        bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=12, use_clear=True)
        px = np.empty(W * H * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        px = px.reshape(H, W, 4)[..., :3]
        np.save(os.path.join(OUT, "bake", f"LM_{g}.npy"), px.astype(np.float16))
        enc = np.clip(px / LIGHTMAP_MAX, 0, 1)
        enc = np.where(enc <= 0.0031308, enc * 12.92, 1.055 * np.power(enc, 1 / 2.4) - 0.055)
        out = bpy.data.images.new("LMout_" + g, W, H, alpha=False)
        out.colorspace_settings.name = "Non-Color"
        rgba = np.concatenate([enc, np.ones((H, W, 1), dtype=np.float32)], axis=2)
        out.pixels.foreach_set(rgba.astype(np.float32).ravel())
        out.filepath_raw = os.path.join(OUT, "bake", f"LM_{g}.png")
        out.file_format = "PNG"
        out.save()
        meta[g] = {"size": [W, H], "max": LIGHTMAP_MAX, "p99": float(np.percentile(px, 99))}
        # Clean bake nodes.
        for slot in ob.material_slots:
            n = slot.material.node_tree.nodes.get("BAKE_TARGET")
            if n:
                slot.material.node_tree.nodes.remove(n)
        me.uv_layers.active = me.uv_layers["UVMap"]
    with open(os.path.join(OUT, "bake", "meta.json"), "w") as f:
        json.dump(meta, f, indent=2)
    bpy.ops.wm.save_as_mainfile(filepath=BAKED)
    print("BAKE OK", meta)


def stage_sprites():
    """Render each tree as a front-facing cut-out with alpha, for web billboards."""
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    setup_render(samples=160)
    sc = bpy.context.scene
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
    trees = {}
    for o in bpy.data.objects:
        if o.get("group") == "trees":
            key = o.name.split("_")[0]
            trees.setdefault(key, []).append(o)
    meta = {}
    for key, objs in trees.items():
        for o in bpy.data.objects:
            o.hide_render = not (o in objs or o.type in ("LIGHT", "CAMERA"))
        # Bounds in world space.
        xs, ys, zs = [], [], []
        dg = bpy.context.evaluated_depsgraph_get()
        for o in objs:
            ev = o.evaluated_get(dg)
            me = ev.to_mesh()
            for v in me.vertices:
                w = o.matrix_world @ v.co
                xs.append(w.x); ys.append(w.y); zs.append(w.z)
            ev.to_mesh_clear()
        cx = (min(xs) + max(xs)) / 2
        cy = (min(ys) + max(ys)) / 2
        width = max(max(xs) - min(xs), max(ys) - min(ys)) * 1.04
        z0, z1 = 0.0, max(zs) * 1.02
        height = z1 - z0
        cam = bpy.data.cameras.new("sprite")
        cam.type = "ORTHO"
        cam.ortho_scale = max(width, height)
        co = bpy.data.objects.new("SpriteCam", cam)
        sc.collection.objects.link(co)
        co.location = (cx, cy - 40, z0 + height / 2)
        co.rotation_euler = (math.pi / 2, 0, 0)
        res = 1024
        if width >= height:
            sc.render.resolution_x, sc.render.resolution_y = res, max(16, int(res * height / width))
        else:
            sc.render.resolution_x, sc.render.resolution_y = max(16, int(res * width / height)), res
        sc.camera = co
        sc.render.filepath = os.path.join(OUT, "sprites", key + ".png")
        bpy.ops.render.render(write_still=True)
        rx, ry = sc.render.resolution_x, sc.render.resolution_y
        big = max(rx, ry)
        meta[key] = {"x": cx, "y": cy, "width": cam.ortho_scale * rx / big, "height": cam.ortho_scale * ry / big,
                     "centerZ": z0 + height / 2}
        bpy.data.objects.remove(co)
    with open(os.path.join(OUT, "sprites", "meta.json"), "w") as f:
        json.dump(meta, f, indent=2)
    print("SPRITES OK", list(meta))


def stage_export():
    bpy.ops.wm.open_mainfile(filepath=BAKED)
    for o in list(bpy.data.objects):
        if o.name in ("Bake_building", "Bake_ground") or o.get("group") == "live":
            continue
        bpy.data.objects.remove(o)
    out = os.path.join(OUT, "web", "metro-durbar.glb")
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format="GLB",
        use_selection=False,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="JPEG",
        export_jpeg_quality=88,
        export_cameras=False,
        export_lights=False,
        export_apply=True,
        export_yup=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7,
    )
    print("EXPORT OK", out, os.path.getsize(out) // 1024, "KB")


STAGES = {"build": stage_build, "refs": stage_refs, "bake": stage_bake, "sprites": stage_sprites, "export": stage_export}
for s in ARGS:
    STAGES[s]()
