"""Check a Case Studio model or release ZIP: python tests/check_glb_buttons.py PATH"""

import json
import struct
import sys
from pathlib import Path
from zipfile import ZipFile, is_zipfile


def check(data, filename):
    json_size = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20:20 + json_size])
    nodes = {node.get("name"): node for node in gltf["nodes"]}
    shell_ids = nodes["手机壳"]["children"]
    shell = {gltf["nodes"][i]["name"]: gltf["nodes"][i] for i in shell_ids}

    # A fitted model supplies the actual screen axes. On an empty case we look
    # toward the inside of the back artwork, which reverses its horizontal axis.
    if "屏幕玻璃与壁纸" in nodes:
        face = nodes["屏幕玻璃与壁纸"]["matrix"]
        right = face[:3]
    else:
        face = shell["DIY 印花"]["matrix"]
        right = [-v for v in face[:3]]
    up = face[4:7]

    def project(vector, axis):
        return sum(a * b for a, b in zip(vector, axis))

    heights = {}
    for name, side in (("操作按钮", -1), ("音量加", -1), ("音量减", -1), ("侧边按钮", 1)):
        matrix = shell[name]["matrix"]
        position = [matrix[12+i] - face[12+i] for i in range(3)]
        assert side * project(position, right) > 0, f"{filename}: {name} is on the wrong edge"
        assert side * project(matrix[8:11], right) > 0, f"{filename}: {name} points inward"
        heights[name] = project(position, up)
    assert heights["操作按钮"] > heights["音量加"] > heights["音量减"], f"{filename}: vertical order"
    root = gltf["nodes"][gltf["scenes"][gltf.get("scene", 0)]["nodes"][0]]
    device = root.get("extras", {}).get("device")
    if device:
        aperture = shell.get("保护壳 · 相机控制开口")
        if device == "iPhone 17e":
            assert aperture is None and "相机控制" not in nodes
        else:
            aperture_matrix = aperture["matrix"]
            marker = (
                (aperture_matrix[12 + i] - face[12 + i]) for i in range(3)
            )
            assert project(marker, right) > 0, f"{filename}: Camera Control opens on the wrong edge"
            if "手机" in nodes:  # GLB excludes the phone group when exporting the empty case.
                control = nodes["相机控制"]["matrix"]
                assert control[13] == aperture_matrix[13], f"{filename}: opening misaligned to Camera Control"
                assert control[13] < shell["侧边按钮"]["matrix"][13], f"{filename}: Camera Control must sit below Side"


if __name__ == "__main__":
    path = Path(sys.argv[1])
    if is_zipfile(path):
        with ZipFile(path) as archive:
            names = [name for name in archive.namelist() if name.lower().endswith(".glb")]
            assert names, "Archive contains no GLB models"
            for name in names:
                check(archive.read(name), name)
        print(f"Verified screen-relative button layout in {len(names)} models.")
    else:
        check(path.read_bytes(), path.name)
        print("Verified screen-relative button layout.")
