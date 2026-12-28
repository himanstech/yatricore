'use client';

import { CheckCircle2, CreditCard, Shield, Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import './Footer.css';

export function Footer() {
  const { openCategoryPage, selectMood, navigate, showToast } = useApp();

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
              <div className="trust-item__label">Certified</div>
              <div className="trust-item__value">ISO 27001 Ready</div>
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
              <div>YatraCore Experiences Pvt Ltd</div>
              <div>Kolkata, West Bengal, India</div>
              <div>Support available 9 AM – 9 PM IST</div>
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
                  Group Trips
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openCategoryPage('Group Experiences')}
                  className="footer-col__link"
                >
                  Group Experiences
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openCategoryPage('Things to Do')}
                  className="footer-col__link"
                >
                  Things to Do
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
              <li>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      'Host Onboarding',
                      'Launch your own experience coming soon!',
                      'info'
                    )
                  }
                  className="footer-col__link"
                >
                  Launch Your Experience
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
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-col__heading">Get in Touch</h3>
            <ul className="footer-contact-list">
              <li className="footer-contact-item">
                <span>+91 98765 43210</span>
              </li>
              <li className="footer-contact-item">
                <span>hello@yatracore.in</span>
              </li>
              <li className="footer-contact-item">
                <span>@yatracore.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© 2026 YatraCore. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
