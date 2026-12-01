from pathlib import Path
import subprocess


project = Path(__file__).resolve().parents[1]
patch = project / "patches/floya_echo.patch"
# git apply checks the whole patch before modifying the pinned checkout.
subprocess.run(["git", "apply", str(patch)], cwd=project / "upstream", check=True)
