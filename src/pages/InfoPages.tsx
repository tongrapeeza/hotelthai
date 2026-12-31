import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock,
  Coffee,
  HeartHandshake,
  Laptop,
  MapPin,
  Presentation,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
  Wifi,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { asset } from '../lib/asset';
import { formatPrice } from '../lib/format';

const spaces = [
  {
    name: 'The Hub Sathorn',
    area: 'สาทร',
    city: 'กรุงเทพมหานคร',
    price: 450,
    rating: 9.1,
    image: asset('images/img-33.jpg'),
    tags: ['Wi-Fi ความเร็วสูง', 'ปลั๊กไฟทุกที่นั่ง', 'ห้องประชุม'],
    note: 'พื้นที่ทำงานร่วมใจกลางย่านธุรกิจ ใกล้ BTS ช่องนนทรี',
  },
  {
    name: 'Baan Work Nimman',
    area: 'นิมมานเหมินท์',
    city: 'เชียงใหม่',
    price: 290,
    rating: 8.9,
    image: asset('images/img-27.jpg'),
    tags: ['กาแฟไม่อั้น', 'สวนกลางแจ้ง', 'โทรศัพท์ฟรี'],
    note: 'คาเฟ่โคเวิร์กกิ้งบรรยากาศอบอุ่น เหมาะกับการทำงานแบบช้า ๆ',
  },
  {
    name: 'Khon Kaen Co-lab',
    area: 'ถนนมิตรภาพ',
    city: 'ขอนแก่น',
    price: 250,
    rating: 8.7,
    image: asset('images/img-32.jpg'),
    tags: ['ห้องประชุมส่วนตัว', 'ที่จอดรถ', 'เปิด 24 ชม.'],
    note: 'พื้นที่ทำงานสำหรับสตาร์ทอัพและทีมขนาดเล็กในใจกลางขอนแก่น',
  },
];

export function CoworkingPage() {
  const { showToast, currency } = useApp();
  useEffect(() => {
    document.title = 'Co-working Space | HotelThai';
  }, []);

  return (
    <div className="page page--info">
      <section className="info-hero">
        <div className="container info-hero-inner">
          <div>
            <span className="hero-kicker"><Laptop size={15} /> Work anywhere in Thailand</span>
            <h1>Co-working Space<br />ทำงานได้ทุกที่ที่คุณไป</h1>
            <p>ค้นหาพื้นที่ทำงานร่วมคุณภาพดีใกล้โรงแรมที่คุณพัก จองรายวันหรือรายชั่วโมง พร้อมอินเทอร์เน็ตความเร็วสูงและกาแฟอุ่น ๆ</p>
          </div>
          <div className="info-hero-art" aria-hidden="true">
            <span className="float-card float-card--one"><Wifi size={18} /> Wi-Fi 1 Gbps</span>
            <span className="float-card float-card--two"><Coffee size={18} /> Free flow coffee</span>
            <span className="float-card float-card--three"><Clock size={18} /> รายวัน / รายเดือน</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-kicker"><Sparkles size={15} /> พื้นที่แนะนำ</span>
              <h2>Co-working Space ยอดนิยม</h2>
              <p>คัดสรรจากทำเล ราคา และคุณภาพการทำงาน</p>
            </div>
          </div>
          <div className="coworking-grid">
            {spaces.map((space) => (
              <article key={space.name} className="coworking-card">
                <div className="coworking-media">
                  <img src={space.image} alt={space.name} />
                  <span className="coworking-price">{formatPrice(space.price, currency)} <small>/ วัน</small></span>
                </div>
                <div className="coworking-body">
                  <div className="coworking-title">
                    <div>
                      <h3>{space.name}</h3>
                      <p><MapPin size={14} /> {space.area}, {space.city}</p>
                    </div>
                    <span className="rating-pill"><Star size={12} fill="currentColor" /> {space.rating.toFixed(1)}</span>
                  </div>
                  <p className="coworking-note">{space.note}</p>
                  <div className="coworking-tags">
                    {space.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => showToast(`บริการจอง ${space.name} จะเปิดให้บริการเร็ว ๆ นี้`, 'info')}
                  >
                    จองที่นั่ง <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="info-strip">
        <div className="container info-strip-grid">
          <div><span><Wifi size={22} /></span><strong>อินเทอร์เน็ตความเร็วสูง</strong><small>ทุกพื้นที่ผ่านการทดสอบความเร็วเพื่อการประชุมออนไลน์</small></div>
          <div><span><UsersRound size={22} /></span><strong>ห้องประชุมพร้อมใช้งาน</strong><small>จองห้องประชุมส่วนตัวสำหรับทีม 4-20 คนได้ล่วงหน้า</small></div>
          <div><span><ShieldCheck size={22} /></span><strong>จองง่าย ยืนยันทันที</strong><small>ชำระเงินออนไลน์อย่างปลอดภัยและรับ QR Code เข้าพื้นที่</small></div>
        </div>
      </section>
    </div>
  );
}

export function EventsPage() {
  const { showToast } = useApp();
  const [form, setForm] = useState({ company: '', name: '', email: '', phone: '', type: 'ประชุมองค์กร', guests: '30', date: '', note: '' });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'จัดกรุ๊ปองค์กร / อีเวนต์ | HotelThai';
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.company.trim() || !form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || !form.phone.trim()) {
      showToast('กรุณากรอกข้อมูลติดต่อและรายละเอียดงานให้ครบถ้วน', 'error');
      return;
    }
    setSent(true);
    showToast('ส่งคำขอใบเสนอราคาเรียบร้อยแล้ว ทีมงานจะติดต่อกลับภายใน 1 วันทำการ', 'success');
  };

  return (
    <div className="page page--info">
      <section className="info-hero info-hero--events">
        <div className="container info-hero-inner">
          <div>
            <span className="hero-kicker"><BriefcaseBusiness size={15} /> Groups & Events</span>
            <h1>จัดกรุ๊ปองค์กร / อีเวนต์<br />ให้ทุกงานออกมาไร้ที่ติ</h1>
            <p>ไม่ว่าจะเป็นประชุมองค์กร งานเลี้ยงขอบคุณลูกค้า หรือทริปสร้างความสัมพันธ์ในทีม เราช่วยคัดสรรโรงแรมและจัดสรรห้องพักในราคาพิเศษสำหรับกรุ๊ป</p>
            <a href="#event-form" className="btn btn-light btn-lg">ขอใบเสนอราคา <ArrowRight size={17} /></a>
          </div>
          <div className="info-hero-art" aria-hidden="true">
            <span className="float-card float-card--one"><UsersRound size={18} /> กรุ๊ป 10–500 คน</span>
            <span className="float-card float-card--two"><Presentation size={18} /> ห้องประชุมครบครัน</span>
            <span className="float-card float-card--three"><Sparkles size={18} /> ราคาพิเศษสำหรับกรุ๊ป</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="info-stats">
            <div><strong>200+</strong><span>โรงแรมพันธมิตรทั่วประเทศ</span></div>
            <div><strong>24 ชม.</strong><span>เวลาตอบกลับเฉลี่ย</span></div>
            <div><strong>10–500</strong><span>รองรับผู้เข้าร่วมงาน</span></div>
            <div><strong>ฟรี</strong><span>บริการวางแผนและประสานงาน</span></div>
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-kicker"><Sparkles size={15} /> บริการของเรา</span>
              <h2>ดูแลทุกขั้นตอนของอีเวนต์</h2>
              <p>ตั้งแต่การเลือกโรงแรมจนถึงการเช็คอินของแขกทุกท่าน</p>
            </div>
          </div>
          <div className="info-cards-three">
            <div className="simple-info-card"><span><Presentation size={21} /></span><h3>ประชุมและสัมมนาองค์กร</h3><p>ห้องประชุมพร้อมอุปกรณ์โสตทัศนูปกรณ์ อาหารว่าง และที่พักสำหรับผู้เข้าร่วมจากต่างจังหวัด</p></div>
            <div className="simple-info-card"><span><HeartHandshake size={21} /></span><h3>งานเลี้ยงและงานแต่งงาน</h3><p>โรงแรมและรีสอร์ทที่มีห้องบอลรูมและพื้นที่จัดงานกลางแจ้ง พร้อมทีมจัดงานมืออาชีพ</p></div>
            <div className="simple-info-card"><span><UsersRound size={21} /></span><h3>ทริปทีมและ Study Tour</h3><p>แพ็กเกจที่พักและกิจกรรมสำหรับคณะขนาดใหญ่ พร้อมราคาพิเศษและการดูแลตลอดทริป</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="event-form">
        <div className="container event-form-layout">
          <div className="event-form-copy">
            <span className="section-kicker"><Send size={15} /> ติดต่อทีมขาย</span>
            <h2>ขอใบเสนอราคาสำหรับกรุ๊ปของคุณ</h2>
            <p>กรอกรายละเอียดเบื้องต้น ทีมผู้เชี่ยวชาญด้านกรุ๊ปและอีเวนต์จะติดต่อกลับภายใน 1 วันทำการ เพื่อเสนอโรงแรมที่เหมาะกับงบประมาณและรูปแบบงานของคุณ</p>
            <ul className="check-list-plain">
              <li><CheckCircle2 size={18} /> เปรียบเทียบโรงแรมหลายแห่งในครั้งเดียว</li>
              <li><CheckCircle2 size={18} /> ราคาพิเศษสำหรับการจองตั้งแต่ 10 ห้องขึ้นไป</li>
              <li><CheckCircle2 size={18} /> วางมัดจำและออกใบเสร็จในนามบริษัทได้</li>
              <li><CheckCircle2 size={18} /> ทีมงานดูแลทั้งภาษาไทยและภาษาอังกฤษ</li>
            </ul>
            <div className="event-contact">
              <span><Building2 size={17} /> บริษัท โฮเทลไทย ทราเวล จำกัด</span>
              <a href="mailto:events@hotelthai.co.th">events@hotelthai.co.th</a>
              <a href="tel:+6620202351">+66(0) 2-020-2351 ต่อ 3</a>
            </div>
          </div>
          <form className="panel-card event-form" onSubmit={handleSubmit}>
            {sent ? (
              <div className="event-success">
                <span><CheckCircle2 size={30} /></span>
                <h3>ได้รับคำขอของคุณแล้ว</h3>
                <p>ทีมงานจะติดต่อกลับที่ <strong>{form.email}</strong> ภายใน 1 วันทำการ พร้อมใบเสนอราคาที่เหมาะกับงานของคุณ</p>
                <button type="button" className="btn btn-outline" onClick={() => setSent(false)}>ส่งคำขออีกครั้ง</button>
              </div>
            ) : (
              <>
                <div className="form-grid-2">
                  <label className="field">
                    <span>ชื่อบริษัท / องค์กร *</span>
                    <input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} placeholder="เช่น บริษัท สุขใจ จำกัด" />
                  </label>
                  <label className="field">
                    <span>ชื่อผู้ติดต่อ *</span>
                    <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="ชื่อ-นามสกุล" />
                  </label>
                  <label className="field">
                    <span>อีเมล *</span>
                    <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@company.com" />
                  </label>
                  <label className="field">
                    <span>เบอร์โทรศัพท์ *</span>
                    <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="08x-xxx-xxxx" />
                  </label>
                  <label className="field">
                    <span>ประเภทงาน</span>
                    <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                      <option>ประชุมองค์กร</option>
                      <option>สัมมนา / อบรม</option>
                      <option>งานเลี้ยงและงานแต่งงาน</option>
                      <option>ทริปทีม / study tour</option>
                      <option>อื่น ๆ</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>จำนวนผู้เข้าร่วม (คน)</span>
                    <input type="number" min={10} max={500} value={form.guests} onChange={(event) => setForm({ ...form, guests: event.target.value })} />
                  </label>
                  <label className="field form-grid-full">
                    <span>วันที่จัดงาน (ถ้ามี)</span>
                    <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
                  </label>
                  <label className="field form-grid-full">
                    <span>รายละเอียดเพิ่มเติม</span>
                    <textarea rows={4} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="เมืองที่ต้องการ งบประมาณต่อห้อง ประเภทห้องประชุม อาหาร ฯลฯ" />
                  </label>
                </div>
                <button type="submit" className="btn btn-primary btn-lg btn-block">ส่งคำขอใบเสนอราคา <Send size={16} /></button>
                <p className="form-privacy">การส่งแบบฟอร์มถือว่าคุณยอมรับ<Link to="/about#privacy">นโยบายความเป็นส่วนตัว</Link>ของเรา</p>
              </>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}

export function AboutPage() {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = 'เกี่ยวกับเรา | HotelThai';
  }, []);

  useEffect(() => {
    if (!hash) return;
    const timer = window.setTimeout(() => {
      const element = document.getElementById(hash.slice(1));
      if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <div className="page page--info">
      <section className="info-hero info-hero--about">
        <div className="container info-hero-inner">
          <div>
            <span className="hero-kicker"><Sparkles size={15} /> About HotelThai</span>
            <h1>เราเชื่อว่าการพักผ่อนที่ดี<br />เริ่มต้นจากการจองที่ไว้วางใจได้</h1>
            <p>HotelThai คือแพลตฟอร์มจองที่พักสัญชาติไทย ที่คัดสรรโรงแรม รีสอร์ท และที่พักเอกลักษณ์ทั่วประเทศ พร้อมราคาที่โปร่งใสและบริการที่จริงใจ</p>
          </div>
          <div className="info-hero-art" aria-hidden="true">
            <span className="float-card float-card--one"><ShieldCheck size={18} /> จ่ายจริง ราคาตรง</span>
            <span className="float-card float-card--two"><Star size={18} /> รีวิวจากผู้เข้าพักจริง</span>
            <span className="float-card float-card--three"><MapPin size={18} /> ครอบคลุมทั่วไทย</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="info-stats">
            <div><strong>21+</strong><span>โรงแรมและที่พักคัดสรร</span></div>
            <div><strong>2 ล้าน+</strong><span>ผู้เข้าพักที่ไว้วางใจ</span></div>
            <div><strong>50,000+</strong><span>รีวิวจากผู้เข้าพักจริง</span></div>
            <div><strong>24 ชม.</strong><span>ทีมบริการลูกค้าทุกวัน</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-story">
          <div className="about-story-images">
            <img className="about-img-main" src={asset('images/img-12.jpg')} alt="โรงแรมที่คัดสรรโดย HotelThai" />
            <img className="about-img-sub" src={asset('images/img-26.jpg')} alt="รีสอร์ทริมน้ำในประเทศไทย" />
            <span className="about-badge"><strong>ตั้งแต่ปี 2016</strong><small>ดูแลทุกการเดินทางของคุณ</small></span>
          </div>
          <div className="about-story-copy">
            <span className="section-kicker"><HeartHandshake size={15} /> เรื่องราวของเรา</span>
            <h2>จากความรักในการท่องเที่ยว สู่แพลตฟอร์มที่พักที่คนไทยไว้ใจ</h2>
            <p>HotelThai เริ่มต้นจากทีมเล็ก ๆ ที่หลงใหลการเดินทางในประเทศไทย และพบว่าการค้นหาที่พักที่ดีนั้นใช้เวลามากเกินไป เราจึงตั้งใจสร้างแพลตฟอร์มที่รวมที่พักคุณภาพ พร้อมข้อมูลที่ชัดเจนและราคาที่เป็นธรรมไว้ในที่เดียว</p>
            <p>ทุกโรงแรมที่อยู่บน HotelThai ผ่านการคัดเลือกจากทีมงาน ทั้งเรื่องความสะอาด ทำเลที่ตั้ง และคุณภาพการบริการ เพื่อให้คุณมั่นใจได้ว่าทุกการจองคือการพักผ่อนที่ดี</p>
            <div className="about-points">
              <span><CheckCircle2 size={17} /> ราคารวมภาษี โปร่งใส</span>
              <span><CheckCircle2 size={17} /> ยืนยันการจองทันที</span>
              <span><CheckCircle2 size={17} /> ทีมช่วยเหลือคนไทย 24 ชม.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tint" id="legal">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-kicker"><ShieldCheck size={15} /> ข้อมูลและนโยบาย</span>
              <h2>เงื่อนไขและความเป็นส่วนตัว</h2>
              <p>เราให้ความสำคัญกับความโปร่งใสและสิทธิของลูกค้าทุกท่าน</p>
            </div>
          </div>
          <div className="legal-grid">
            <article className="legal-card" id="terms">
              <h3>เงื่อนไขการใช้บริการ</h3>
              <p>การใช้งานเว็บไซต์และบริการจองที่พักของ HotelThai ถือว่าคุณยอมรับเงื่อนไขฉบับนี้ ราคาที่แสดงเป็นราคาต่อห้องต่อคืน รวมภาษีและค่าธรรมเนียมแล้ว ยกเว้นระบุไว้เป็นอย่างอื่น</p>
              <p>การยืนยันการจองจะสมบูรณ์เมื่อระบบออกหมายเลขการจองและส่งอีเมลยืนยันให้คุณ เงื่อนไขการยกเลิกและคืนเงินเป็นไปตามแผนค่าห้องที่เลือกขณะจอง</p>
              <p>HotelThai ทำหน้าที่เป็นตัวกลางในการจองที่พัก การให้บริการเข้าพักเป็นความรับผิดชอบของโรงแรมแต่ละแห่งตามกฎหมายที่เกี่ยวข้อง</p>
            </article>
            <article className="legal-card" id="privacy">
              <h3>นโยบายความเป็นส่วนตัว</h3>
              <p>เราเก็บรวบรวมข้อมูลส่วนบุคคลที่จำเป็นต่อการให้บริการ เช่น ชื่อ อีเมล เบอร์โทรศัพท์ และข้อมูลการจอง เพื่อใช้ยืนยันตัวตน ออกเอกสารการจอง และปรับปรุงประสบการณ์การใช้งานของคุณ</p>
              <p>ข้อมูลของท่านจะถูกเก็บรักษาอย่างปลอดภัยด้วยมาตรการทางเทคนิคที่เหมาะสม และจะเปิดเผยต่อโรงแรมที่ท่านจองเท่าที่จำเป็นต่อการเข้าพักเท่านั้น</p>
              <p>ท่านมีสิทธิขอเข้าถึง แก้ไข หรือลบข้อมูลส่วนบุคคลของตนได้โดยติดต่อ support@hotelthai.co.th</p>
            </article>
            <article className="legal-card" id="cookies">
              <h3>นโยบายคุกกี้</h3>
              <p>เว็บไซต์ HotelThai ใช้คุกกี้เพื่อจดจำการตั้งค่าภาษาและสกุลเงิน วิเคราะห์การใช้งานเว็บไซต์ และนำเสนอข้อเสนอที่เกี่ยวข้องกับความสนใจของคุณ</p>
              <p>คุณสามารถจัดการหรือปิดคุกกี้บางประเภทได้ผ่านการตั้งค่าเบราว์เซอร์ อย่างไรก็ตาม การปิดคุกกี้ที่จำเป็นอาจทำให้บางฟังก์ชันของเว็บไซต์ทำงานไม่สมบูรณ์</p>
            </article>
            <article className="legal-card" id="help">
              <h3>ศูนย์ช่วยเหลือ</h3>
              <p><strong>ฉันต้องการเปลี่ยนแปลงหรือยกเลิกการจอง</strong><br />เข้าสู่ระบบ ไปที่ “การจอง” แล้วเลือก “ดูรายละเอียด” เพื่อตรวจสอบเงื่อนไขหรือยกเลิกการจองที่เข้าเงื่อนไข</p>
              <p><strong>ติดต่อเจ้าหน้าที่</strong><br />อีเมล support@hotelthai.co.th · โทร +66(0) 2-020-2351 · LINE @HotelThai (ทุกวัน 08:00–22:00 น.)</p>
              <p><strong>เวลาตอบกลับ</strong><br />โดยปกติทีมงานจะตอบกลับภายใน 2 ชั่วโมงในเวลาทำการ และภายใน 24 ชั่วโมงสำหรับวันหยุด</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-cta">
            <div>
              <span className="section-kicker section-kicker--light"><Sparkles size={15} /> พร้อมออกเดินทางหรือยัง?</span>
              <h2>ค้นหาที่พักที่ใช่สำหรับทริปถัดไปของคุณ</h2>
              <p>โรงแรมและรีสอร์ทคัดสรรทั่วไทย พร้อมข้อเสนอพิเศษทุกวัน</p>
            </div>
            <Link to="/search" className="btn btn-light btn-lg">ค้นหาโรงแรม <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
