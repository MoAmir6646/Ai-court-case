import { Link } from 'react-router-dom'
import { Scale, Users, ShieldCheck, Mail, Search } from 'lucide-react'
import './Footer.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand-col">
          <div className="footer__brand">
            <span className="footer__brand-icon">
              <Scale size={18} strokeWidth={2.25} />
            </span>
            <span className="footer__brand-name">Nyaya Sahayak</span>
          </div>
          <p className="footer__tagline">
            AI-powered court case reader — helping clients and advocates understand legal documents, relevant law, and next steps with clarity.
          </p>
          <div className="footer__trust">
            <ShieldCheck size={14} className="footer__trust-icon" />
            <span>Bar Council verified advocates only</span>
          </div>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Explore</h4>
          <Link to="/lawyers" className="footer__link">
            <Users size={13} /> Find a Lawyer
          </Link>
          <Link to="/legal-guide" className="footer__link">
            <Search size={13} /> Legal Guide
          </Link>
        </div>

        <div className="footer__col">
          <h4 className="footer__heading">Account</h4>
          <Link to="/login" className="footer__link">
            Log in
          </Link>
          <Link to="/register" className="footer__link">
            Create account
          </Link>
          <a href="mailto:support@nyayasahayak.com" className="footer__link">
            <Mail size={13} /> support@nyayasahayak.com
          </a>
        </div>
      </div>

      <div className="footer__bottom">
        <p className="footer__copyright">
          © {year} Nyaya Sahayak. All rights reserved.
        </p>
        <p className="footer__note">
          AI-assisted legal research — not a substitute for professional legal advice.
        </p>
      </div>
    </footer>
  )
}