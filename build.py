# Builds index.html from site.html with the project pictures embedded, so one file works anywhere.
import base64, pathlib
root = pathlib.Path(__file__).parent
uri = lambda f, t: f"data:image/{t};base64," + base64.b64encode((root / f).read_bytes()).decode()
page = (root / "site.html").read_text(encoding="utf8")
for f in (root / "work").glob("*.webp"):
    page = page.replace(f"%{f.stem}%", uri(f"work/{f.name}", "webp"))
(root / "index.html").write_text(page, encoding="utf8")
