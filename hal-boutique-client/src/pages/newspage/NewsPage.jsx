import { useEffect, useState, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { fetchArticles, fetchVouchers } from '../../services/products.api';
import { globalContext } from '../../context/globalContext';
import './newspageStyle/newspage.scss';

const NewsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useContext(globalContext);
  const [articles, setArticles] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    Promise.all([fetchArticles(), fetchVouchers()]).then(([artRes, vouRes]) => {
      const list = artRes?.data || [];
      setArticles(list);
      setVouchers(vouRes?.data || []);

      const targetId = searchParams.get('article');
      if (targetId) {
        const found = list.find((a) => a.id === targetId);
        if (found) setSelectedArticle(found);
      } else if (list.length > 0) {
        setSelectedArticle(list[0]);
      }
    });
  }, [searchParams]);

  const copyCode = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
    }
    showToast(`Đã sao chép mã ưu đãi ${code}. Áp dụng tại trang thanh toán!`);
  };

  return (
    <main className="hm-news">
      <section className="hm-news_hero">
        <div className="hm-container">
          <span className="hm-eyebrow">THE MAISON ARCHITECTURAL JOURNAL</span>
          <h1>Tạp Chí Kiến Trúc, Vật Liệu & Nghệ Thuật Sống</h1>
          <p>
            Góc nhìn chuyên sâu từ các Kiến trúc sư nội thất HAL MAISON về xu hướng Quiet Luxury, bí quyết bảo dưỡng da thuộc Ý và nghệ thuật sắp đặt ánh sáng.
          </p>
        </div>
      </section>

      {selectedArticle && (
        <section className="hm-container hm-news_reader">
          <div className="hm-reader-card">
            <div className="hm-reader-card_media">
              <img src={selectedArticle.img} alt={selectedArticle.title} />
            </div>
            <div className="hm-reader-card_content">
              <div className="hm-reader-card_meta">
                <span>{selectedArticle.category}</span>
                <span>•</span>
                <span>{selectedArticle.date}</span>
                <span>•</span>
                <span>{selectedArticle.readTime}</span>
              </div>
              <h2>{selectedArticle.title}</h2>
              <p className="hm-reader-card_lead">{selectedArticle.excerpt}</p>
              <div className="hm-reader-card_paragraphs">
                {selectedArticle.content?.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <Link to="/shop/all" className="hm-btn hm-btn-outline">
                Khám phá thiết kế trong bài viết →
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="hm-container hm-news_layout">
        <div className="hm-news_articles">
          <h3 className="hm-news_subhead">Tất Cả Ấn Phẩm Chuyên Đề</h3>
          <div className="hm-news_grid">
            {articles.map((art) => (
              <article
                key={art.id}
                className={`hm-art-card pointer ${
                  selectedArticle?.id === art.id ? 'is-current' : ''
                }`}
                onClick={() => {
                  setSelectedArticle(art);
                  setSearchParams({ article: art.id });
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
              >
                <img src={art.img} alt={art.title} />
                <div className="hm-art-card_body">
                  <span>{art.category} • {art.date}</span>
                  <h4>{art.title}</h4>
                  <p>{art.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="hm-news_sidebar">
          <div className="hm-privilege-box">
            <span className="hm-eyebrow">VIP PRIVILEGES</span>
            <h3>Đặc Quyền Ưu Đãi Tháng 12</h3>
            <p>Sao chép mã đặc quyền để sử dụng trực tiếp khi đặt hàng trực tuyến:</p>

            <div className="hm-privilege-list">
              {vouchers.map((v) => (
                <div className="hm-voucher-ticket" key={v.code}>
                  <div>
                    <strong>{v.code}</strong>
                    <p>{v.description}</p>
                  </div>
                  <button
                    type="button"
                    className="hm-btn hm-btn-bronze"
                    onClick={() => copyCode(v.code)}
                  >
                    Sao chép
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="hm-consult-promo">
            <span className="hm-eyebrow">BESPOKE SERVICE</span>
            <h3>Khảo Sát & Phác Thảo Mặt Bằng 3D Miễn Phí</h3>
            <p>
              Dành cho chủ nhân Biệt thự & Penthouse đăng ký lịch làm việc riêng cùng Kiến trúc sư trưởng.
            </p>
            <Link to="/contacts" className="hm-btn hm-btn-primary" style={{ width: '100%' }}>
              Đặt lịch hẹn 1:1
            </Link>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default NewsPage;
