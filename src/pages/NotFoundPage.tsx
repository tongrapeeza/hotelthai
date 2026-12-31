import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="container not-found">
        <span className="not-found-code">404</span>
        <span className="empty-ico"><Compass size={30} /></span>
        <h1>ไม่พบหน้าที่คุณกำลังค้นหา</h1>
        <p>อาจเป็นเพราะลิงก์เปลี่ยนไปหรือที่พักนี้ไม่มีอยู่ในระบบแล้ว ลองกลับไปค้นหาโรงแรมที่ใช่สำหรับคุณได้เลย</p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary btn-lg">กลับสู่หน้าแรก <ArrowRight size={17} /></Link>
          <Link to="/search" className="btn btn-outline btn-lg"><Search size={17} /> ค้นหาโรงแรม</Link>
        </div>
      </div>
    </div>
  );
}
