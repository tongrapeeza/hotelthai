import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-col footer-company">
          <h3>บริษัท โฮเทลไทย ทราเวล จำกัด (สำนักงานใหญ่)</h3>
          <p>
            เลขที่ 101 ทรู ดิจิทัล พาร์ค ออฟฟิศ ทาวเวอร์ ชั้น 12A
            <br />
            ถนนสุขุมวิท แขวงบางจาก เขตพระโขนง กรุงเทพมหานคร 10260
          </p>
          <p>ใบอนุญาตประกอบธุรกิจนำเที่ยว ทท 11/08384</p>
        </div>

        <div className="footer-col">
          <h3>ติดต่อเรา</h3>
          <a href="mailto:support@hotelthai.co.th" className="footer-contact">
            <span className="footer-ico"><Mail size={16} /></span>
            <span>
              <small>อีเมล</small>
              support@hotelthai.co.th
            </span>
          </a>
          <a href="tel:+6620202351" className="footer-contact">
            <span className="footer-ico"><Phone size={16} /></span>
            <span>
              <small>เบอร์ติดต่อ</small>
              +66(0) 2-020-2351
            </span>
          </a>
          <a href="https://line.me" target="_blank" rel="noreferrer" className="footer-contact">
            <span className="footer-ico"><MessageCircle size={16} /></span>
            <span>
              <small>Line Official Account</small>
              @HotelThai
            </span>
          </a>
        </div>

        <div className="footer-col footer-links">
          <h3>ช่วยเหลือ</h3>
          <Link to="/about#help">เงื่อนไขการใช้บริการ</Link>
          <Link to="/about#privacy">นโยบายความเป็นส่วนตัว</Link>
          <Link to="/about#cookies">นโยบายคุกกี้</Link>
          <Link to="/about#help">ศูนย์ช่วยเหลือ</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© Copyright 2016-2026 hotelthai.co.th — All rights reserved.</span>
        <span>ราคาที่แสดงเป็นราคารวมภาษีและค่าธรรมเนียมแล้ว</span>
      </div>
    </footer>
  );
}
