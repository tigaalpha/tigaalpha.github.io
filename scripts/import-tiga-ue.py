"""Run in Unreal Editor 5 with Python Editor Script Plugin enabled.
Extract the pack, then select Tools > Execute Python Script and this file.
Static relief meshes face the camera from the same direction as the Blender lineup.
"""
from pathlib import Path
import unreal

root=Path(__file__).resolve().parent
target='/Game/TIGA/Evolution'
sources=[root/('TIGA_%02d.fbx'%i) for i in range(1,11)]
if not all(p.is_file() for p in sources):
    raise RuntimeError('Extract all ten FBX files beside the importer.')
if unreal.EditorAssetLibrary.does_directory_exist(target):
    raise RuntimeError('Choose a new target directory to preserve existing assets.')
for source in sources:
    task=unreal.AssetImportTask()
    ui=unreal.FbxImportUI()
    ui.set_editor_property('import_as_skeletal',False)
    ui.set_editor_property('import_mesh',True)
    ui.set_editor_property('import_textures',True)
    ui.set_editor_property('import_materials',True)
    ui.static_mesh_import_data.set_editor_property('combine_meshes',True)
    ui.static_mesh_import_data.set_editor_property('auto_generate_collision',False)
    for prop,value in dict(filename=str(source),destination_path=target+'/'+source.stem,
                           automated=True,replace_existing=False,save=True,options=ui).items():
        task.set_editor_property(prop,value)
    unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    if not any(isinstance(a,unreal.StaticMesh) for a in task.get_objects()):
        raise RuntimeError('No static mesh returned for '+source.name)
    unreal.log('TIGA imported '+source.stem)
