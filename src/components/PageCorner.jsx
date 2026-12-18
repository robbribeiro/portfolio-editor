import "./PageCorner.css";

// Trimmed widths from the clothingcatalog and mailbook atlases.
const widths = {
  "folio-close_right": [47, 109],
  "folio-page_left": [47, 109],
  "folio-page_right": [47, 109],
  "mailbook-close": [49, 112],
  "mailbook-page_left": [47, 110],
  "mailbook-page_right": [48, 110],
};

export default function PageCorner({ sprite }) {
  const [idle, expanded] = widths[sprite];
  const src = "/media/ui/" + sprite;
  const close = sprite.includes("close");
  const corner = close ? "top-right" : sprite.endsWith("left") ? "bottom-left" : "bottom-right";
  return <span className={"page-corner " + corner} aria-hidden="true"
    style={{ "--idle-width": idle, "--expanded-width": expanded }}>
    <img src={src + ".png"} alt="" />
    <img src={src + "-hover.png"} alt="" />
    {close && <img src={src + "-active.png"} alt="" />}
  </span>;
}
