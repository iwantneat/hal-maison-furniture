import { Link } from 'react-router-dom';
import './componentStyle/Footer.scss';

const Footer = () => {
  return (
    <footer className="hm-footer">
      <div className="hm-container hm-footer_top">
        <div className="hm-footer_cta">
          <span className="hm-eyebrow">BESPOKE INTERIOR SERVICE</span>
          <h2>Đặt Lịch Tư Vấn Thiết Kế Không Gian Riêng 1:1</h2>
          <p>
            Đội ngũ Kiến trúc sư trưởng HAL MAISON sẵn sàng đón tiếp quý khách tại VIP Lounge hoặc khảo sát trực tiếp tại Biệt thự & Penthouse.
          </p>
        </div>
        <div className="hm-footer_cta-actions">
          <Link to="/contacts" className="hm-btn hm-btn-bronze">
            Đặt lịch hẹn tư vấn
          </Link>
          <Link to="/address" className="hm-btn hm-btn-outline is-light">
            Hệ thống Showroom
          </Link>
        </div>
      </div>

      <div className="hm-container hm-footer_grid">
        <div className="hm-footer_brand">
          <div className="hm-footer_logo">HAL MAISON</div>
          <span className="hm-footer_tag">ATELIER NỘI THẤT CAO CẤP</span>
          <p>
            Nhà chế tác và phân phối nội thất thượng lưu phong cách Ý & Bắc Âu. Tuyển chọn 100% da bò Full-grain vùng Tuscany, gỗ Óc Chó Bắc Mỹ hạng FAS và đá cẩm thạch tự nhiên nguyên phiến.
          </p>
          <div className="hm-footer_contact-lines">
            <span>Hotline VIP: <strong>0909 888 999</strong></span>
            <span>Email: <strong>concierge@halmaison.vn</strong></span>
            <span>Giờ mở cửa: <strong>09:00 – 21:00 (Thứ 2 – Chủ Nhật)</strong></span>
          </div>
        </div>

        <div className="hm-footer_col">
          <h4>Không Gian Sống</h4>
          <ul>
            <li><Link to="/shop/phong-khach">Phòng Khách (Living Salon)</Link></li>
            <li><Link to="/shop/phong-an">Phòng Ăn (Dining Room)</Link></li>
            <li><Link to="/shop/phong-ngu">Phòng Ngủ (Master Suite)</Link></li>
            <li><Link to="/shop/phong-lam-viec">Phòng Làm Việc (Executive Study)</Link></li>
            <li><Link to="/shop/den-trang-tri">Đèn & Nghệ Thuật Chiếu Sáng</Link></li>
          </ul>
        </div>

        <div className="hm-footer_col">
          <h4>Đặc Quyền Dịch Vụ</h4>
          <ul>
            <li><Link to="/contacts">Tư vấn thiết kế 3D Bespoke</Link></li>
            <li><Link to="/address">Trải nghiệm mẫu vật liệu tại VIP Lounge</Link></li>
            <li><Link to="/news">Tạp chí Kiến trúc & Vật liệu</Link></li>
            <li><Link to="/contacts">Giao lắp White-Glove toàn quốc</Link></li>
            <li><Link to="/contacts">Bảo hành khung gỗ 10 năm & bảo dưỡng da Ý</Link></li>
          </ul>
        </div>

        <div className="hm-footer_col">
          <h4>Flagship Showrooms</h4>
          <div className="hm-footer_showroom">
            <strong>TP.HCM — Thảo Điền Gallery</strong>
            <p>168 Xuân Thủy, P. Thảo Điền, TP. Thủ Đức</p>
          </div>
          <div className="hm-footer_showroom">
            <strong>Hà Nội — Tây Hồ Atelier</strong>
            <p>88 Xuân Diệu, P. Quảng An, Q. Tây Hồ</p>
          </div>
          <div className="hm-footer_showroom">
            <strong>Đà Nẵng — Villa Lounge</strong>
            <p>216 Bạch Đằng, Q. Hải Châu, Đà Nẵng</p>
          </div>
        </div>
      </div>

      <div className="hm-footer_bottom">
        <div className="hm-container hm-footer_bottom-inner">
          <span>© 2026 Công Ty TNHH Nội Thất Kiến Trúc HAL MAISON. Bảo lưu mọi quyền.</span>
          <span>Node.js Express REST API • Bespoke Luxury E-Commerce</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
