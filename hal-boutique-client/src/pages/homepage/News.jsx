import { useNavigate, Link } from 'react-router-dom';

const News = ({ articles = [] }) => {
  const nav = useNavigate();

  return (
    <section className="hm-journal hm-container">
      <div className="hm-section-head is-split">
        <div>
          <span className="hm-eyebrow">THE MAISON JOURNAL</span>
          <h2>Tạp Chí Kiến Trúc & Nghệ Thuật Sống</h2>
        </div>
        <Link to="/news" className="hm-btn hm-btn-outline">
          Đọc tất cả bài viết
        </Link>
      </div>

      <div className="hm-journal_grid">
        {articles.map((art) => (
          <article
            className="hm-journal-card pointer"
            key={art.id}
            onClick={() => nav(`/news?article=${art.id}`)}
          >
            <div className="hm-journal-card_img">
              <img src={art.img} alt={art.title} loading="lazy" />
            </div>
            <div className="hm-journal-card_body">
              <div className="hm-journal-card_meta">
                <span>{art.category}</span>
                <span>•</span>
                <span>{art.readTime}</span>
              </div>
              <h3>{art.title}</h3>
              <p>{art.excerpt}</p>
              <span className="hm-journal-card_more">Đọc bài viết →</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default News;
