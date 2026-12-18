import illustration from "../assets/banner.svg";
import "../styles/banner.css";

export default function Banner({ title, subtitle, image = illustration, alt = "" }) {
  return (
    <header className="banner">
      <div className="banner-text">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <img className="banner-img" src={image} alt={alt} />
    </header>
  );
}
