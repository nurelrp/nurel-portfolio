# Builds index.html from drafts/h.html with both images embedded, so one file works anywhere.
import base64, pathlib
root = pathlib.Path(__file__).parent
uri = lambda f, t: f"data:image/{t};base64," + base64.b64encode((root / f).read_bytes()).decode()
page = (root / "drafts/h.html").read_text(encoding="utf8")
(root / "index.html").write_text(page.replace("%PHOTO%", uri("photo/nurel.webp", "webp")).replace("%MAP%", uri("photo/lightmap.png", "png")), encoding="utf8")
