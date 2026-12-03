from pathlib import Path
import subprocess


project = Path(__file__).resolve().parents[1]
patches = [project / "patches" / name for name in ("floya_echo.patch", "floya_link_tile.patch")]
# git apply checks the whole patch before modifying the pinned checkout.
subprocess.run(["git", "apply", *map(str, patches)], cwd=project / "upstream", check=True)
