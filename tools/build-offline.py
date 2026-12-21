"""Run after build-web.cjs. Package the same game for file:// without a server."""
from base64 import b64encode
from pathlib import Path
import re
import sys
from zipfile import ZipFile, ZIP_DEFLATED

dist = Path(__file__).resolve().parents[1] / "dist"
out = Path(sys.argv[1])
home = "双击开始游戏.html"
html = (dist / "index.html").read_text(encoding="utf-8")
bundles = set(re.findall(r"(?:oddly-start|framing-preview)-[a-f0-9]+\.(?:css|js)", html))
if len(bundles) != 3 or "location.protocol!=='file:'" not in html:
    raise ValueError("Rebuild and check the local boot path before packaging")


def font(match):
    # file:// fonts can be blocked even when adjacent scripts and pictures work.
    data = (dist / match[1]).read_bytes()
    return "url('data:font/woff2;base64," + b64encode(data).decode("ascii") + "')"


files = {}
for folder in ("media", "assets", "chapter2-art"):
    for f in sorted((dist / folder).rglob("*")):
        if f.is_file() and not f.name.startswith("."):
            files[f.relative_to(dist).as_posix()] = f.read_bytes()

# The generated paths already point to verified WebP images. Include originals
# only when the build kept an unmapped asset or a direct fallback.
compressed = {Path(name).name[:-5] for name in files if name.endswith(".webp")}
for f in sorted((dist / "seaside").iterdir()):
    if f.is_file() and f.name not in compressed and not f.name.startswith("."):
        files["seaside/" + f.name] = f.read_bytes()

files[home] = html.encode()
for name in sorted(bundles):
    text = (dist / name).read_text(encoding="utf-8")
    if name.endswith(".css"):
        text = re.sub(r"""url\(['"]?([\w./-]+\.woff2)['"]?\)""", font, text)
    else:
        text = text.replace("location.href='index.html'", "location.href='" + home + "'")
    files[name] = text.encode()

files["游戏说明.txt"] = ("""见怪不怪 · Oddly Normal

请先解压整个文件夹，再用 Chrome 或 Edge 打开「双击开始游戏.html」。
不需要联网、安装程序或启动服务器。请保留所有文件的相对位置。
建议使用电脑和键盘游玩，进入游戏前请留意音量。游戏含突然出现的画面及音效。

存档保存在本机浏览器中。继续游玩请使用同一浏览器和同一文件位置，
避免使用隐私窗口或清除网站数据。离线版与官网的存档相互独立。

Unzip the entire folder. Open 双击开始游戏.html in Chrome or Edge.
Keep the folder together and use the same browser and path for local saves.
""").replace("\n", "\r\n").encode("utf-8-sig")

with ZipFile(out, "x", ZIP_DEFLATED, compresslevel=6) as archive:
    for name, data in files.items():
        archive.writestr("OddlyNormal/" + name, data)
with ZipFile(out) as archive:
    if archive.testzip() is not None:
        raise ValueError("ZIP integrity check failed")
print(out, len(files), "files", out.stat().st_size, "bytes")
