'use client';

import { CheckCircle2, CreditCard, Shield, Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import './Footer.css';

export function Footer() {
  const { openCategoryPage, selectMood, navigate, siteInfo } = useApp();
  const socials = siteInfo?.socials || {};
  const supportPhone = siteInfo?.supportPhone || '';
  const helloEmail = siteInfo?.helloEmail || siteInfo?.supportEmail || '';
  const supportHours = siteInfo?.supportHours || '';

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__trust">
          <div className="trust-item">
            <div className="trust-item__icon trust-item__icon--blue">
              <Shield size={16} />
            </div>
            <div className="trust-item__text">
              <div className="trust-item__label">Verified</div>
              <div className="trust-item__value">Trusted Hosts</div>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-item__icon trust-item__icon--pink">
              <CreditCard size={16} />
            </div>
            <div className="trust-item__text">
              <div className="trust-item__label">Secured by</div>
              <div className="trust-item__value">Razorpay Merchant</div>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-item__icon trust-item__icon--emerald">
              <CheckCircle2 size={16} />
            </div>
            <div className="trust-item__text">
              <div className="trust-item__label">Transparent</div>
              <div className="trust-item__value">No Hidden Fees</div>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-item__icon trust-item__icon--amber">
              <Zap size={16} />
            </div>
            <div className="trust-item__text">
              <div className="trust-item__label">Instant</div>
              <div className="trust-item__value">Booking Confirm</div>
            </div>
          </div>
        </div>

        <div className="site-footer__grid">
          <div className="footer-brand">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="footer-brand__logo"
              aria-label="Go to YatraCore home"
            >
              Yatra<span className="footer-brand__accent">Core</span>
            </button>
            <p className="footer-brand__tagline">
              Curated trips &amp; experiences{' '}
              <span className="footer-brand__accent">near you</span>
            </p>
            <div className="footer-brand__info">
              <div>{siteInfo?.brandName ? `${siteInfo.brandName} Experiences Pvt Ltd` : ''}</div>
              <div>Kolkata, West Bengal, India</div>
              {supportHours && <div>Support available {supportHours}</div>}
            </div>
          </div>

          <div className="footer-col">
            <h3 className="footer-col__heading">Explore</h3>
            <ul className="footer-col__list">
              <li>
                <button
                  type="button"
                  onClick={() => openCategoryPage('Group Trips')}
                  className="footer-col__link"
                >
                  Trips &amp; Getaways
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openCategoryPage('Group Experiences')}
                  className="footer-col__link"
                >
                  Experiences
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openCategoryPage('Things to Do')}
                  className="footer-col__link"
                >
                  Activities
                </button>
              </li>

              <li>
                <button
                  type="button"
                  onClick={() => selectMood('Custom Trips')}
                  className="footer-col__link"
                >
                  Plan a Custom Trip
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-col__heading">Company</h3>
            <ul className="footer-col__list">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="footer-col__link"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('blogs')}
                  className="footer-col__link"
                >
                  Blogs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="footer-col__link"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-col__heading">Quick Links</h3>
            <ul className="footer-col__list">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('privacy')}
                  className="footer-col__link"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('terms')}
                  className="footer-col__link"
                >
                  Terms and Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('refund')}
                  className="footer-col__link"
                >
                  Refund &amp; Cancellation Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('sitemap')}
                  className="footer-col__link"
                >
                  Sitemap
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col footer-col--contact">
            <h3 className="footer-col__heading">Get in Touch</h3>
            <div className="footer-contact-body">
              <ul className="footer-contact-list">
                {supportPhone && (
                  <li className="footer-contact-item">
                    <a
                      href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                      className="footer-contact-link"
                    >
                      {supportPhone}
                    </a>
                  </li>
                )}
                {helloEmail && (
                  <li className="footer-contact-item">
                    <a
                      href={`mailto:${helloEmail}`}
                      className="footer-contact-link"
                    >
                      {helloEmail}
                    </a>
                  </li>
                )}
              </ul>

              <div className="footer-socials" aria-label="Social media">
                {socials.facebook && (
                  <a
                    href={socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YatraCore on Facebook"
                    className="footer-social-btn"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2V11H7.4v3h2.7v8h3.4z" />
                    </svg>
                  </a>
                )}
                {socials.instagram && (
                  <a
                    href={socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YatraCore on Instagram"
                    className="footer-social-btn"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                )}
                {socials.x && (
                  <a
                    href={socials.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YatraCore on X"
                    className="footer-social-btn"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}
                {socials.youtube && (
                  <a
                    href={socials.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YatraCore on YouTube"
                    className="footer-social-btn"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© 2026 YatraCore. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
