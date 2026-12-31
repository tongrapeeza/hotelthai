import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CalendarCheck2, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, showToast, user } = useApp();
  const [email, setEmail] = useState(user?.email ?? 'teerapong.c@example.com');
  const [password, setPassword] = useState('hotelthai123');
  const [error, setError] = useState('');

  const redirect = searchParams.get('redirect');
  const target = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/account/bookings';

  useEffect(() => {
    document.title = 'เข้าสู่ระบบ | HotelThai';
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง');
      return;
    }
    if (password.trim().length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    setError('');
    login(email.trim());
    showToast('เข้าสู่ระบบเรียบร้อยแล้ว ยินดีต้อนรับกลับมา', 'success');
    navigate(target, { replace: true });
  };

  return (
    <div className="page page--login">
      <div className="container login-layout">
        <section className="login-visual">
          <span className="hero-kicker"><Sparkles size={15} /> HotelThai Rewards</span>
          <h1>ทุกการเดินทาง<br />เริ่มต้นด้วยการพักผ่อนที่ดี</h1>
          <p>เข้าสู่ระบบเพื่อจัดการการจอง รับข้อเสนอพิเศษเฉพาะสมาชิก และสะสมสิทธิประโยชน์ทุกครั้งที่เข้าพัก</p>
          <ul>
            <li><span><CalendarCheck2 size={19} /></span><div><strong>จัดการการจองง่ายในที่เดียว</strong><small>ดู แก้ไข หรือยกเลิกการจองได้ด้วยตัวเองตลอด 24 ชั่วโมง</small></div></li>
            <li><span><BadgeCheck size={19} /></span><div><strong>ข้อเสนอพิเศษก่อนใคร</strong><small>ส่วนลดโรงแรมและราคาสมาชิกที่คัดสรรมาเพื่อคุณ</small></div></li>
            <li><span><ShieldCheck size={19} /></span><div><strong>ปลอดภัยทุกธุรกรรม</strong><small>ข้อมูลการชำระเงินได้รับการเข้ารหัสและปกป้องอย่างดี</small></div></li>
          </ul>
        </section>

        <section className="login-card">
          <span className="login-card-ico"><LockKeyhole size={24} /></span>
          <h2>เข้าสู่ระบบ</h2>
          <p>ยินดีต้อนรับกลับมา! กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ</p>
          <form onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>อีเมล</span>
              <div className="input-with-icon">
                <Mail size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
              </div>
            </label>
            <label className="field">
              <span>รหัสผ่าน</span>
              <div className="input-with-icon">
                <LockKeyhole size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="รหัสผ่าน"
                  autoComplete="current-password"
                />
              </div>
            </label>
            {error && <p className="login-error">{error}</p>}
            <button type="submit" className="btn btn-primary btn-lg btn-block">
              เข้าสู่ระบบ <ArrowRight size={17} />
            </button>
          </form>
          <p className="login-demo">โหมดสาธิต: สามารถใช้อีเมลและรหัสผ่านใดก็ได้ (อย่างน้อย 6 ตัวอักษร)</p>
          <div className="login-links">
            <Link to="/">กลับสู่หน้าแรก</Link>
            <Link to="/about#help">ต้องการความช่วยเหลือ?</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
