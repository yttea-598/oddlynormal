"""Run after build-web.cjs. Package the same game for file:// without a server."""
from base64 import b64encode
from pathlib import Path
import re
import sys
from zipfile import ZipFile, ZIP_DEFLATED

dist = Path(__file__).resolve().parents[1] / "dist"
out = Path(sys.argv[1])
game_folder = "Oddly Normal"
home = "Start Game.html"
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

files["README.txt"] = (f"""Oddly Normal · 见怪不怪

Getting started
1. Extract the entire ZIP file and open the “{game_folder}” folder.
2. Open “{home}” in Google Chrome or Microsoft Edge.
   Keep all files and subfolders together.
3. Choose your preferred language, then select New Game to begin or
   Continue to resume. You can change the language in Settings.

The game runs offline. No installation, internet connection or local server
is required. For the best experience, use a computer with a keyboard.

Sound and visuals
Some scenes feature sudden images and sound effects. Please check your
volume before you start. You can adjust music and sound effects in Settings.

Saved games
Your progress is stored locally in your browser. To keep your saves, use
the same browser and browser profile, and leave the game folder in the
same location. Avoid private browsing and do not clear your browser data.
The offline edition and the website have separate saves.


开始游戏
1. 完整解压压缩包，打开「{game_folder}」文件夹。
2. 用 Google Chrome 或 Microsoft Edge 打开「{home}」。
   请保留所有文件和子文件夹的相对位置。
3. 选择你想使用的语言，点击「开始游戏」或「继续游戏」。也可以在设置中切换语言。

无需联网、安装程序或启动服务器。建议使用电脑和键盘游玩。

画面与音效
游戏中有突然出现的画面及音效，开始前请留意音量。可在设置中调整音乐和音效。

游戏存档
进度保存在本机浏览器中。继续游玩时请使用同一浏览器和同一用户配置，
保留游戏文件夹的位置，避免使用隐私窗口或清除浏览器数据。
离线版与官网的存档相互独立。
""").replace("\n", "\r\n").encode("utf-8-sig")

with ZipFile(out, "x", ZIP_DEFLATED, compresslevel=6) as archive:
    for name, data in files.items():
        archive.writestr(game_folder + "/" + name, data)
with ZipFile(out) as archive:
    if archive.testzip() is not None:
        raise ValueError("ZIP integrity check failed")
print(out, len(files), "files", out.stat().st_size, "bytes")
