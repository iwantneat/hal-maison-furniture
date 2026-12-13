import { useState, useContext, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { submitConsultation } from '../../services/products.api';
import { globalContext } from '../../context/globalContext';
import './contactspage.scss';

const ContactsPage = () => {
  const [searchParams] = useSearchParams();
  const { user, showToast } = useContext(globalContext);

  const productInterest = searchParams.get('product') || '';
  const preselectedShowroom = searchParams.get('showroom') || 'sr-hcm';

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phoneNumber || '',
    email: user?.email || '',
    showroomId: preselectedShowroom,
    spaceType: 'Biệt thự / Villa',
    budgetRange: '200 – 500 triệu ₫',
    preferredDate: '',
    message: productInterest
      ? `Tôi muốn được tư vấn chi tiết và xem mẫu vật liệu thực tế cho sản phẩm: ${productInterest}.`
      : '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await submitConsultation(form);
    setSubmitting(false);
    if (res?.status === 201 && res.data) {
      setConfirmed(res.data);
      showToast(res.message);
    } else {
      showToast(res?.message || 'Không thể gửi yêu cầu tư vấn.', 'error');
    }
  };

  return (
    <main className="hm-contacts">
      <section className="hm-contacts_hero">
        <div className="hm-container">
          <span className="hm-eyebrow">PRIVATE CONCIERGE & INTERIOR CONSULTATION</span>
          <h1>Đặt Lịch Tư Vấn Thiết Kế Nội Thất 1:1</h1>
          <p>
            Làm việc trực tiếp cùng Kiến trúc sư trưởng HAL MAISON để lựa chọn vật liệu da thuộc, đá tự nhiên và giải pháp bố trí mặt bằng tối ưu nhất cho không gian sống của quý khách.
          </p>
        </div>
      </section>

      <section className="hm-container hm-contacts_grid">
        <div className="hm-contacts_info">
          <div className="hm-contacts_card">
            <span className="hm-eyebrow">ATELIER CONCIERGE</span>
            <h3>Đặc Quyền Khi Đặt Lịch Hẹn Trước</h3>
            <ul>
              <li>✦ Đón tiếp riêng tại phòng VIP Lounge cùng bộ sưu tập hơn 400 mẫu da Ý, gỗ quý & đá cẩm thạch.</li>
              <li>✦ Hỗ trợ dựng phối cảnh 3D mặt bằng thực tế và tùy chỉnh kích thước Bespoke theo kiến trúc nhà.</li>
              <li>✦ Chính sách bảo hành kết cấu khung gỗ 10 năm và bảo dưỡng bề mặt da định kỳ tại gia.</li>
            </ul>
          </div>

          <div className="hm-contacts_card">
            <h3>Thông Tin Liên Hệ Trực Tiếp</h3>
            <p><strong>Tổng đài Tư vấn Kiến trúc:</strong> 0909 888 999</p>
            <p><strong>Chăm sóc Hậu mãi & Bảo hành:</strong> 028 3899 8899</p>
            <p><strong>Email Doanh nghiệp & Dự án:</strong> concierge@halmaison.vn</p>
            <p><strong>Giờ hoạt động:</strong> 09:00 – 21:00 (Tất cả các ngày trong tuần)</p>
            <Link to="/address" className="hm-contacts_link">
              Xem địa chỉ 3 Flagship Showroom toàn quốc →
            </Link>
          </div>
        </div>

        <div className="hm-contacts_form-wrap">
          {confirmed ? (
            <div className="hm-contacts_confirmed">
              <span className="hm-eyebrow">BOOKING CODE: {confirmed._id}</span>
              <h2>Đã Ghi Nhận Lịch Hẹn Của Quý Khách</h2>
              <p>
                Cảm ơn <strong>{confirmed.fullName}</strong>. Kiến trúc sư phụ trách tại HAL MAISON sẽ liên hệ qua số <strong>{confirmed.phone}</strong> trong vòng 30 phút để xác nhận khung giờ đón tiếp chu đáo nhất.
              </p>
              <button
                type="button"
                className="hm-btn hm-btn-primary"
                onClick={() => setConfirmed(null)}
              >
                Đặt thêm yêu cầu khác
              </button>
            </div>
          ) : (
            <form className="hm-contacts_form" onSubmit={handleSubmit}>
              <h3>Thông Tin Đặt Lịch Hẹn</h3>
              <div className="hm-form-grid">
                <div className="hm-field">
                  <label htmlFor="c-name">Họ và tên quý khách *</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    placeholder="Nguyễn Hoàng Minh"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="c-phone">Số điện thoại *</label>
                  <input
                    id="c-phone"
                    type="tel"
                    required
                    placeholder="0909 123 456"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="c-email">Email</label>
                  <input
                    id="c-email"
                    type="email"
                    placeholder="hoangminh@gmail.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="c-date">Ngày hẹn mong muốn</label>
                  <input
                    id="c-date"
                    type="date"
                    value={form.preferredDate}
                    onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                  />
                </div>

                <div className="hm-field">
                  <label htmlFor="c-sr">Địa điểm tư vấn</label>
                  <select
                    id="c-sr"
                    value={form.showroomId}
                    onChange={(e) => setForm({ ...form, showroomId: e.target.value })}
                  >
                    <option value="sr-hcm">TP.HCM — Flagship Thảo Điền</option>
                    <option value="sr-hn">Hà Nội — Atelier Tây Hồ</option>
                    <option value="sr-dn">Đà Nẵng — Villa Lounge Bạch Đằng</option>
                    <option value="onsite">Khảo sát trực tiếp tại công trình của tôi</option>
                  </select>
                </div>

                <div className="hm-field">
                  <label htmlFor="c-space">Loại hình không gian</label>
                  <select
                    id="c-space"
                    value={form.spaceType}
                    onChange={(e) => setForm({ ...form, spaceType: e.target.value })}
                  >
                    <option value="Biệt thự / Villa">Biệt thự / Dinh thự</option>
                    <option value="Penthouse / Duplex">Penthouse / Duplex</option>
                    <option value="Căn hộ hạng sang">Căn hộ hạng sang</option>
                    <option value="Văn phòng Chủ tịch">Phòng Chủ tịch / Executive Office</option>
                  </select>
                </div>

                <div className="hm-field is-full">
                  <label htmlFor="c-budget">Ngân sách đầu tư dự kiến</label>
                  <select
                    id="c-budget"
                    value={form.budgetRange}
                    onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                  >
                    <option value="Dưới 200 triệu ₫">Sản phẩm lẻ (Dưới 200 triệu ₫)</option>
                    <option value="200 – 500 triệu ₫">Tổ hợp phòng (200 – 500 triệu ₫)</option>
                    <option value="500 triệu – 1.5 tỷ ₫">Nội thất trọn gói (500 triệu – 1.5 tỷ ₫)</option>
                    <option value="Trên 1.5 tỷ ₫">Dự án Bespoke Dinh thự (Trên 1.5 tỷ ₫)</option>
                  </select>
                </div>

                <div className="hm-field is-full">
                  <label htmlFor="c-msg">Nhu cầu chi tiết (Phong cách, kích thước, mặt bằng...)</label>
                  <textarea
                    id="c-msg"
                    rows="4"
                    placeholder="Chia sẻ mong muốn của quý khách về không gian cần hoàn thiện..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="hm-btn hm-btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Đang gửi lịch hẹn...' : 'Xác nhận đặt lịch tư vấn 1:1'}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
};

export default ContactsPage;
