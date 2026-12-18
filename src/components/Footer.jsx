import "../styles/footer.css";

export default function Footer() {
  return (
    <footer className="page-footer">
      <svg className="footer-wave" viewBox="0 0 1200 42" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#6acbc5" d="M0 26Q175 -12 380 19T800 15T1200 21V42H0Z" />
        <path fill="currentColor" d="M0 30Q160 0 390 28T800 24T1200 28V42H0Z" />
      </svg>
      <div className="footer-grid">
        <section>
          <h2>About</h2>
          <p>[About Map Games]</p>
        </section>
        <section>
          <h2>Resources</h2>
          <p>[Resource links]</p>
        </section>
        <section>
          <h2>Contact</h2>
          <p>[Contact information]</p>
        </section>
        <section>
          <h2>Legal</h2>
          <p>[Legal information]</p>
        </section>
      </div>
      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} Map Games</span>
        <a href="#root">Back to top <span aria-hidden="true">&uarr;</span></a>
      </div>
    </footer>
  );
}
