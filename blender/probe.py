import bpy, sys
print("VERSION", bpy.app.version_string)
nt = bpy.data.worlds.new("w"); nt.use_nodes = True
sky = nt.node_tree.nodes.new("ShaderNodeTexSky")
print("SKY TYPES", [e.identifier for e in sky.bl_rna.properties['sky_type'].enum_items])
print("SKY PROPS", [p.identifier for p in sky.bl_rna.properties])
prefs = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX','CUDA','NONE'):
    try:
        prefs.compute_device_type = t
        prefs.get_devices()
        print("DEV", t, [(d.name, d.type) for d in prefs.devices])
    except Exception as e: print("ERR", t, e)
print("VIEW", [e.identifier for e in bpy.context.scene.view_settings.bl_rna.properties['view_transform'].enum_items])
print("BAKE", [e.identifier for e in bpy.types.BakeSettings.bl_rna.properties['target'].enum_items] if hasattr(bpy.types,'BakeSettings') else '')
import addon_utils
print("GLTF", [m.__name__ for m in addon_utils.modules() if 'gltf' in m.__name__])
