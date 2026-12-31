import Banner from "./Banner.jsx";
import Footer from "./Footer.jsx";
import "../styles/map-page.css";

/** Render inside AuthProvider. Remaining props configure the banner. */
export default function MapPage({ children, title = "Map", ...bannerProps }) {
  return (
    <div className="map-page">
      <Banner title={title} {...bannerProps} />
      <main className="map-page-content">{children}</main>
      <Footer />
    </div>
  );
}
