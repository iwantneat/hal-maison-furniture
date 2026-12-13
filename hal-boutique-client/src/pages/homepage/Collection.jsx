import { useNavigate } from 'react-router-dom';

const Collections = ({ categories = [], collections = [] }) => {
  const nav = useNavigate();

  return (
    <>
      <section className="hm-rooms hm-container">
        <div className="hm-section-head">
          <span className="hm-eyebrow">CURATED SPACES</span>
          <h2>Nghệ Thuật Sống Theo Từng Không Gian</h2>
        </div>

        <div className="hm-rooms_strip">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="hm-room-tile pointer"
              onClick={() => nav(`/shop/${cat.id}`)}
            >
              <img src={cat.banner} alt={cat.name} loading="lazy" />
              <div className="hm-room-tile_overlay">
                <span>{cat.subtitle}</span>
                <h3>{cat.name}</h3>
                <small>{cat.productCount} thiết kế tuyển chọn →</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="hm-collections">
        <div className="hm-container">
          <div className="hm-section-head">
            <span className="hm-eyebrow">SIGNATURE COLLECTIONS 2026</span>
            <h2>Bộ Sưu Tập Chủ Đạo</h2>
            <p>
              Ba ngôn ngữ thẩm mỹ định hình phong cách sống thượng lưu đương đại tại HAL MAISON.
            </p>
          </div>

          <div className="hm-collections_grid">
            {collections.map((col) => (
              <article
                className="hm-col-card pointer"
                key={col.id}
                onClick={() => nav(col.url)}
              >
                <div className="hm-col-card_img">
                  <img src={col.img} alt={col.title} loading="lazy" />
                </div>
                <div className="hm-col-card_body">
                  <span className="hm-eyebrow">{col.subtitle}</span>
                  <h3>{col.title}</h3>
                  <p>{col.description}</p>
                  <span className="hm-col-card_cta">Khám phá bộ sưu tập →</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Collections;
