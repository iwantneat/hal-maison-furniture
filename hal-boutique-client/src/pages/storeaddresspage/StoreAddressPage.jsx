import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchShowrooms } from '../../services/products.api';
import './storeaddresspage.scss';

const StoreAddressPage = () => {
  const [showrooms, setShowrooms] = useState([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchShowrooms().then((res) => {
      if (res?.data) setShowrooms(res.data);
    });
  }, []);

  return (
    <main className="hm-showrooms">
      <section className="hm-showrooms_hero">
        <div className="hm-container">
          <span className="hm-eyebrow">FLAGSHIP GALLERIES & DESIGN ATELIERS</span>
          <h1>Hệ Thống Không Gian Trưng Bày HAL MAISON</h1>
          <p>
            Trải nghiệm trực tiếp chất cảm của da bò thuộc thảo mộc Tuscany, phiến đá Travertine tự nhiên và hơn 18 tổ hợp phòng mẫu thực tế tại 3 thành phố lớn.
          </p>
        </div>
      </section>

      <section className="hm-container hm-showrooms_list">
        {showrooms.map((sr, index) => (
          <article
            className={`hm-sr-card ${index % 2 === 1 ? 'is-reversed' : ''}`}
            key={sr.id}
          >
            <div className="hm-sr-card_media">
              <img src={sr.img} alt={sr.name} />
              <span className="hm-sr-card_badge">{sr.badge}</span>
            </div>

            <div className="hm-sr-card_body">
              <span className="hm-eyebrow">{sr.city}</span>
              <h2>{sr.name}</h2>
              <div className="hm-sr-card_meta">
                <p><strong>Địa chỉ:</strong> {sr.address}</p>
                <p><strong>Điện thoại:</strong> {sr.phone} • <strong>Hotline VIP:</strong> {sr.hotline}</p>
                <p><strong>Giờ đón khách:</strong> {sr.hours}</p>
              </div>

              <ul className="hm-sr-card_features">
                {sr.features?.map((f, i) => (
                  <li key={i}>✦ {f}</li>
                ))}
              </ul>

              <div className="hm-sr-card_actions">
                <Link
                  to={`/contacts?showroom=${sr.id}`}
                  className="hm-btn hm-btn-primary"
                >
                  Đặt lịch tham quan riêng
                </Link>
                <Link to="/shop/all" className="hm-btn hm-btn-outline">
                  Xem sản phẩm trưng bày
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
};

export default StoreAddressPage;
