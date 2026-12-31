import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, X } from 'lucide-react';

type ChatMessage = {
  from: 'bot' | 'user';
  text: string;
};

const initialMessages: ChatMessage[] = [
  { from: 'bot', text: 'สวัสดีค่ะ 👋 ยินดีต้อนรับสู่ HotelThai มีอะไรให้ช่วยเรื่องการจองที่พักไหมคะ' },
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);
  const replyTimer = useRef<number | null>(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    return () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current);
    };
  }, []);

  const send = (text: string) => {
    const message = text.trim();
    if (!message) return;
    setMessages((prev) => [...prev, { from: 'user', text: message }]);
    setInput('');
    if (replyTimer.current) window.clearTimeout(replyTimer.current);
    replyTimer.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: 'ขอบคุณสำหรับข้อความค่ะ ทีมงานจะตอบกลับภายใน 5 นาที หรือโทรหาเราได้ที่ +66(0) 2-020-2351 ค่ะ',
        },
      ]);
    }, 750);
  };

  return (
    <>
      {open && (
        <section className="chat-panel" aria-label="แชทกับ HotelThai">
          <div className="chat-head">
            <div>
              <strong>HotelThai Help</strong>
              <span><i className="online-dot" /> ทีมบริการลูกค้า · ออนไลน์</span>
            </div>
            <button type="button" className="icon-btn icon-btn--light" onClick={() => setOpen(false)} aria-label="ปิดแชท">
              <X size={18} />
            </button>
          </div>
          <div className="chat-body" ref={bodyRef}>
            {messages.map((message, index) => (
              <p key={index} className={`chat-bubble chat-bubble--${message.from}`}>
                {message.text}
              </p>
            ))}
          </div>
          <div className="chat-quick">
            <Link to="/search" onClick={() => setOpen(false)}>ค้นหาโรงแรม</Link>
            <Link to="/account/bookings" onClick={() => setOpen(false)}>การจองของฉัน</Link>
            <a href="tel:+6620202351">โทรหาเรา</a>
          </div>
          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="พิมพ์ข้อความ..."
              aria-label="พิมพ์ข้อความ"
            />
            <button type="submit" aria-label="ส่งข้อความ" disabled={!input.trim()}>
              <Send size={17} />
            </button>
          </form>
        </section>
      )}
      <button
        type="button"
        className={`chat-fab${open ? ' is-open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? 'ปิดแชท' : 'เปิดแชทช่วยเหลือ'}
        aria-expanded={open}
      >
        {open ? <X size={24} /> : <MessageCircle size={25} />}
        {!open && <span className="chat-fab-badge" />}
      </button>
    </>
  );
}
