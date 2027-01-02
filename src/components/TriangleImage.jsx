import "../styles/triangle-image.css";

/**
 * Crops an image to a right triangle in the bottom-left corner of its box, whatever the box's shape.
 * The long side fades out: `fade` is how deep the fade reaches, from 0 (sharp) to 100 (to the corner).
 * Size and place it with `className`.
 */
export default function TriangleImage({ src, alt = "", fade = 50, className = "" }) {
  return <img className={"triangle-image " + className} src={src} alt={alt} style={{ "--fade": fade }} />;
}
