# Builds index.html from site.html with the photo embedded, so one file works anywhere.
import base64, pathlib
root = pathlib.Path(__file__).parent
uri = lambda f, t: f"data:image/{t};base64," + base64.b64encode((root / f).read_bytes()).decode()
page = (root / "site.html").read_text(encoding="utf8")
(root / "index.html").write_text(page.replace("%PHOTO%", uri("photo/nurel.webp", "webp")), encoding="utf8")
