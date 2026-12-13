import { Link } from 'react-router-dom';

const Sliders = ({ hero }) => {
  const title =
    hero?.title || 'Kiến Tạo Không Gian Sống Độc Bản Vượt Thời Gian';
  const description =
    hero?.description ||
    'Tinh tuyển những tuyệt tác nội thất chế tác từ da bò Full-grain vùng Tuscany, gỗ Óc Chó Bắc Mỹ hạng FAS và đá cẩm thạch Carrara tự nhiên.';
  const primaryImg = hero?.primaryImg || '/images/furniture/hero-living.jpg';
  const stats = hero?.stats || [
    { value: '10 Năm', label: 'Bảo hành kết cấu khung gỗ quý' },
    { value: '100%', label: 'Da thuộc thảo mộc & đá tự nhiên' },
    { value: 'White-Glove', label: 'Giao lắp tận nơi bởi nghệ nhân' },
  ];

  return (
    <section className="hm-hero">
      <div className="hm-container hm-hero_grid">
        <div className="hm-hero_content">
          <span className="hm-eyebrow">
            {hero?.eyebrow || 'BESPOKE ITALIAN & ARCHITECTURAL LIVING'}
          </span>
          <h1>{title}</h1>
          <p>{description}</p>

          <div className="hm-hero_actions">
            <Link to="/shop/all" className="hm-btn hm-btn-primary">
              Khám phá bộ sưu tập
            </Link>
            <Link to="/contacts" className="hm-btn hm-btn-outline">
              Đặt lịch tư vấn 1:1
            </Link>
          </div>

          <div className="hm-hero_stats">
            {stats.map((item, idx) => (
              <div className="hm-hero_stat" key={idx}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hm-hero_visual">
          <div className="hm-hero_main-frame">
            <img src={primaryImg} alt="HAL MAISON Grand Living Room" />
            <div className="hm-hero_floating-card">
              <span>MILANO HERITAGE 2026</span>
              <strong>Sofa Da Bò Ý Bellagio & Bàn Trà Đá Travertine</strong>
              <Link to="/productdetail/phong-khach/furn-001">Xem chi tiết tuyệt tác →</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Sliders;
