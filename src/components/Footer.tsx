import './Footer.css'

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <p>Developed by Dipesh</p>
      <p className="site-footer-note">For official use only</p>
      <p>© {year} HydroTreeMap. All rights reserved.</p>
    </footer>
  )
}
