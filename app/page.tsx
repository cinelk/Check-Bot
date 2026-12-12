import Link from "next/link";

const WHATSAPP_URL = "https://whatsapp.com/channel/YOUR_CHANNEL_ID";

export default function Home() {
  return (
    <main>
      <header className="nav wrap">
        <b className="brand">SL LEAK</b>
        <Link className="muted navlink" href="/admin">
          Admin
        </Link>
      </header>

      <section className="hero">
        <div className="wrap hero-inner">
          <span className="badge">VIDEO LIBRARY</span>
          <h1 className="hero-title">
            Watch the <span className="accent">full story.</span>
          </h1>
          <p className="muted hero-sub">
            අපේ WhatsApp Channel එකේ share කරන video link එක open කරලා මෙතනින්ම බලන්න.
          </p>
          <a className="btn cta" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            Join WhatsApp Channel
          </a>
        </div>
      </section>

      <section className="wrap">
        <h2 className="section-title">How it works</h2>
        <div className="steps">
          <div className="panel step">
            <span className="num">1</span>
            <h3>Channel එකට join වෙන්න</h3>
            <p className="muted">අලුත් video link ලැබෙන්නේ WhatsApp Channel එකෙන්.</p>
          </div>
          <div className="panel step">
            <span className="num">2</span>
            <h3>Link එක open කරන්න</h3>
            <p className="muted">ඔයාට අවශ්‍ය video එකේ link එක tap කරන්න.</p>
          </div>
          <div className="panel step">
            <span className="num">3</span>
            <h3>Watch කරන්න</h3>
            <p className="muted">Video එක මෙතන player එකේම play වෙනවා.</p>
          </div>
        </div>
      </section>

      <footer className="muted footer">
        Only content that you own or are authorized to distribute should be uploaded.
      </footer>
    </main>
  );
}
