import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { globalContext } from '../../context/globalContext';
import { registerAPI, loginAPI } from '../../services/Auth.api';
import './authpage.scss';

const LoginPage = () => {
  const nav = useNavigate();
  const { loginSession, showToast } = useContext(globalContext);
  const [loginData, setLoginData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const performLogin = async (credentials) => {
    setLoading(true);
    const res = await loginAPI(credentials);
    setLoading(false);

    if (res?.status === 200 && res.token) {
      loginSession(res.token, res.user);
      showToast(res.message);
      nav(res.user?.role === 'admin' ? '/admin' : '/');
    } else {
      showToast(res?.message || 'Đăng nhập thất bại.', 'error');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(loginData);
  };

  return (
    <main className="hm-auth">
      <div className="hm-auth_shell">
        <div className="hm-auth_visual">
          <img src="/images/furniture/showroom-flagship.jpg" alt="HAL MAISON Atelier" />
          <div className="hm-auth_visual-overlay">
            <span className="hm-eyebrow">HAL MAISON PRIVÉ</span>
            <h2>Chào Mừng Quý Khách Trở Lại Không Gian Thượng Lưu</h2>
            <p>
              Đăng nhập để quản lý hồ sơ bảo hành khung gỗ 10 năm, theo dõi tiến độ giao lắp White-Glove và nhận ưu đãi thành viên Diamond Privé.
            </p>
          </div>
        </div>

        <div className="hm-auth_panel">
          <Link to="/" className="hm-auth_back">← Quay về Trang chủ</Link>
          <span className="hm-eyebrow">MEMBER SIGN IN</span>
          <h1>Đăng Nhập Hội Viên</h1>

         {/*<div className="hm-auth_demo">
            <span>Đăng nhập nhanh tài khoản trải nghiệm:</span>
            <div className="hm-auth_demo-btns">
              <button
                type="button"
                className="pointer"
                onClick={() => {
                  const creds = { username: 'khachhang', password: '123456' };
                  setLoginData(creds);
                  performLogin(creds);
                }}
              >
                Khách VIP (khachhang / 123456)
              </button>
              <button
                type="button"
                className="pointer"
                onClick={() => {
                  const creds = { username: 'admin', password: 'admin123' };
                  setLoginData(creds);
                  performLogin(creds);
                }}
              >
                Quản trị Atelier (admin / admin123)
              </button>
            </div>
          </div>*/}

          <form className="hm-auth_form" onSubmit={handleSubmit}>
            <div className="hm-field">
              <label htmlFor="username">Tên đăng nhập hoặc Email</label>
              <input
                id="username"
                type="text"
                required
                placeholder="khachhang hoặc email@domain.com"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
              />
            </div>

            <div className="hm-field">
              <label htmlFor="password">Mật khẩu</label>
              <input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="hm-btn hm-btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Đang xác thực...' : 'Đăng nhập'}
            </button>
          </form>

          <p className="hm-auth_switch">
            Chưa là hội viên HAL MAISON? <Link to="/register">Đăng ký đặc quyền ngay</Link>
          </p>
        </div>
      </div>
    </main>
  );
};

const RegisterPage = () => {
  const nav = useNavigate();
  const { loginSession, showToast } = useContext(globalContext);
  const [regData, setRegData] = useState({
    name: '',
    username: '',
    email: '',
    phoneNumber: '',
    address: '',
    password: '',
    passwordAgain: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (regData.password !== regData.passwordAgain) {
      showToast('Mật khẩu xác nhận không trùng khớp.', 'error');
      return;
    }

    setLoading(true);
    const { passwordAgain: _ignore, ...payload } = regData;
    const res = await registerAPI(payload);
    setLoading(false);

    if (res?.status === 201) {
      loginSession(res.token, res.user);
      showToast(res.message);
      nav('/');
    } else {
      showToast(res?.message || 'Đăng ký không thành công.', 'error');
    }
  };

  return (
    <main className="hm-auth">
      <div className="hm-auth_shell">
        <div className="hm-auth_visual">
          <img src="/images/furniture/hero-living.jpg" alt="HAL MAISON Living" />
          <div className="hm-auth_visual-overlay">
            <span className="hm-eyebrow">JOIN HAL MAISON</span>
            <h2>Trở Thành Hội Viên Đặc Quyền</h2>
            <p>
              Nhận ngay mã ưu đãi 10% đơn hàng đầu tiên, sổ bảo hành điện tử trọn đời và thư mời tham dự triển lãm nội thất thường niên.
            </p>
          </div>
        </div>

        <div className="hm-auth_panel">
          <Link to="/" className="hm-auth_back">← Quay về Trang chủ</Link>
          <span className="hm-eyebrow">CREATE ACCOUNT</span>
          <h1>Đăng Ký Tài Khoản Hội Viên</h1>

          <form className="hm-auth_form" onSubmit={handleSubmit}>
            <div className="hm-form-grid" style={{ marginBottom: 0 }}>
              <div className="hm-field">
                <label htmlFor="r-name">Họ và tên *</label>
                <input
                  id="r-name"
                  type="text"
                  required
                  placeholder="Nguyễn Hoàng Minh"
                  value={regData.name}
                  onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label htmlFor="r-user">Tên đăng nhập *</label>
                <input
                  id="r-user"
                  type="text"
                  required
                  placeholder="hoangminh88"
                  value={regData.username}
                  onChange={(e) => setRegData({ ...regData, username: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label htmlFor="r-email">Email *</label>
                <input
                  id="r-email"
                  type="email"
                  required
                  placeholder="minh@gmail.com"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label htmlFor="r-phone">Số điện thoại *</label>
                <input
                  id="r-phone"
                  type="tel"
                  required
                  placeholder="0909123456"
                  value={regData.phoneNumber}
                  onChange={(e) => setRegData({ ...regData, phoneNumber: e.target.value })}
                />
              </div>

              <div className="hm-field is-full">
                <label htmlFor="r-addr">Địa chỉ giao lắp mặc định *</label>
                <input
                  id="r-addr"
                  type="text"
                  required
                  placeholder="Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh"
                  value={regData.address}
                  onChange={(e) => setRegData({ ...regData, address: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label htmlFor="r-pass">Mật khẩu (tối thiểu 6 ký tự) *</label>
                <input
                  id="r-pass"
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                />
              </div>

              <div className="hm-field">
                <label htmlFor="r-pass2">Xác nhận mật khẩu *</label>
                <input
                  id="r-pass2"
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={regData.passwordAgain}
                  onChange={(e) => setRegData({ ...regData, passwordAgain: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              className="hm-btn hm-btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Đang khởi tạo...' : 'Hoàn tất đăng ký'}
            </button>
          </form>

          <p className="hm-auth_switch">
            Đã có tài khoản hội viên? <Link to="/login">Đăng nhập ngay</Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export { LoginPage, RegisterPage };
