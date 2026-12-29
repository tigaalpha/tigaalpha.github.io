"""Run via UE5 Execute Python Script with Interchange glTF and Python enabled.
Import into a dedicated content folder. To stage edited assets for web review,
run again with TIGA_EXPORT_DIR pointing to an empty output directory.
"""
import os
from pathlib import Path
import unreal as ue

tools = ue.AssetToolsHelpers.get_asset_tools()
target = os.getenv("TIGA_EXPORT_DIR")
for src in sorted((Path(__file__).resolve().parents[1] / "assets").glob("orbit-*.glb")):
    folder = "/Game/TigaOrbit/" + src.stem.replace("-", "_")
    if not target and not ue.EditorAssetLibrary.does_directory_exist(folder):
        task = ue.AssetImportTask()
        for key, value in dict(filename=str(src), destination_path=folder,
                               automated=True, replace_existing=False, save=True).items():
            task.set_editor_property(key, value)
        tools.import_asset_tasks([task])
    assets = [ue.EditorAssetLibrary.load_asset(path) for path in ue.EditorAssetLibrary.list_assets(folder)]
    meshes = [a for a in assets if isinstance(a, ue.StaticMesh)]
    if len(meshes) != 1:
        raise RuntimeError(f"Expected one static mesh in {folder}, got {len(meshes)}")
    ue.log(f"TIGA Orbit {meshes[0].get_path_name()}")
    if target:
        dst = Path(target).resolve() / src.name
        dst.parent.mkdir(parents=True, exist_ok=True)
        if dst.exists():
            raise FileExistsError(dst)
        success, messages = ue.GLTFExporter.export_to_gltf(meshes[0], str(dst), ue.GLTFExportOptions(), set())
        if not success:
            raise RuntimeError(str(messages))
