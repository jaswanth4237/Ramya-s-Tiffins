import { CREDIT_PREFIX, SPLASH_BRAND } from '../../data/site.js';
import './FooterCredit.css';

export default function FooterCredit() {
  const brand = SPLASH_BRAND.replace(/\s/g, '');

  return (
    <span className="footer-credit">
      <span className="footer-credit-prefix">{CREDIT_PREFIX}</span>
      <span className="footer-credit-brand">{brand}</span>
    </span>
  );
}
