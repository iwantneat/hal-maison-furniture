import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useState, useContext } from 'react';

import { menu } from './headerData';
import Cart from './Cart';
import Search from './Search';
import { globalContext } from '../context/globalContext';
import './componentStyle/Header.scss';

const Header = () => {
  const nav = useNavigate();
  const location = useLocation();
  const {
    user,
    ctUserID,
    logoutSession,
    cartCount,
    cartOpen,
    setCartOpen,
  } = useContext(globalContext);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedRoom, setExpandedRoom] = useState(null);

  const goToPath = (url) => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    nav(url);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchKeyword.trim()) {
      setSearchOpen(true);
    }
  };

  const isActive = (prefix) => {
    if (prefix === '/') return location.pathname === '/';
    return location.pathname.startsWith(prefix);
  };

  return (
    <>
      <div className="hm-topbar">
        <div className="hm-container hm-topbar_inner">
          <span>MIỄN PHÍ GIAO LẮP WHITE-GLOVE TOÀN QUỐC</span>
          <span className="hm-topbar_divider hm-hide-mobile">•</span>
          <span>
            MÃ VIP: <strong>HALVIP10</strong> (-10%)
          </span>
          <span className="hm-topbar_divider hm-hide-mobile">•</span>
          <span className="hm-hide-mobile">PRIVATE ATELIER: 0909 888 999</span>
        </div>
      </div>

      <header className="hm-header">
        <div className="hm-container hm-header_inner">
          <div className="hm-brand pointer" onClick={() => goToPath('/')}>
            <div className="hm-brand_mark" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
                <rect x="1.5" y="1.5" width="33" height="33" rx="2" stroke="#9A7B4F" strokeWidth="1.5" />
                <path d="M11 10V26M25 10V26M11 18H25" stroke="#1C1917" strokeWidth="1.8" />
                <circle cx="18" cy="18" r="2.2" fill="#9A7B4F" />
              </svg>
            </div>
            <div className="hm-brand_text">
              <span className="hm-brand_name">HAL MAISON</span>
              <span className="hm-brand_sub">ATELIER NỘI THẤT CAO CẤP</span>
            </div>
          </div>

          <nav className="hm-nav">
            <Link to="/" className={`hm-nav_link ${isActive('/') ? 'is-active' : ''}`}>
              Trang chủ
            </Link>

            <div
              className="hm-nav_mega-wrap"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <Link
                to="/shop/all"
                className={`hm-nav_link ${isActive('/shop') ? 'is-active' : ''}`}
                onClick={() => setMegaOpen(false)}
              >
                Không gian & Sản phẩm
              </Link>

              {megaOpen && (
                <div className="hm-mega">
                  <div className="hm-mega_grid">
                    {menu.map((room) => (
                      <div className="hm-mega_col" key={room.path}>
                        <span className="hm-mega_sub">{room.subtitle}</span>
                        <div
                          className="hm-mega_title pointer"
                          onClick={() => goToPath(`/shop/${room.path}`)}
                        >
                          {room.category}
                        </div>
                        <ul className="hm-mega_list">
                          {room.collection.map((sub) => (
                            <li
                              key={sub.id}
                              className="pointer"
                              onClick={() =>
                                goToPath(`/shop/${room.path}?subCategory=${sub.id}`)
                              }
                            >
                              {sub.name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div
                    className="hm-mega_spotlight pointer"
                    onClick={() => goToPath('/shop/all')}
                  >
                    <img
                      src="/images/furniture/showroom-flagship.jpg"
                      alt="HAL MAISON Showroom"
                    />
                    <div className="hm-mega_spotlight_caption">
                      <span>BST MỚI 2026</span>
                      <strong>Khám phá toàn bộ 18 tuyệt tác →</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/address"
              className={`hm-nav_link ${isActive('/address') ? 'is-active' : ''}`}
            >
              Showroom
            </Link>

            <Link
              to="/news"
              className={`hm-nav_link ${isActive('/news') ? 'is-active' : ''}`}
            >
              Tạp chí
            </Link>

            <Link
              to="/contacts"
              className={`hm-nav_link ${isActive('/contacts') ? 'is-active' : ''}`}
            >
              Tư vấn 1:1
            </Link>
          </nav>

          <div className="hm-actions">
            <div className="hm-searchbar">
              <input
                type="text"
                placeholder="Tìm sofa da Ý, bàn gỗ óc chó..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
              <button
                type="button"
                className="hm-searchbar_btn pointer"
                aria-label="Tìm kiếm"
                onClick={() => setSearchOpen(true)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20L16.5 16.5" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              className="hm-icon-btn hm-mobile-search-btn pointer"
              aria-label="Mở tìm kiếm"
              onClick={() => setSearchOpen(true)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20L16.5 16.5" />
              </svg>
            </button>

            <div className="hm-account">
              <button
                type="button"
                className="hm-icon-btn pointer"
                onClick={() => {
                  if (!ctUserID) nav('/login');
                  else if (user?.role === 'admin') nav('/admin');
                  else nav('/user/profile');
                }}
                title={user ? user.name || user.username : 'Đăng nhập hội viên'}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
                </svg>
                {ctUserID && <span className="hm-account_dot" />}
              </button>

              <div className="hm-account_menu">
                {ctUserID ? (
                  <>
                    <div className="hm-account_head">
                      <strong>{user?.name || user?.username || 'Hội viên VIP'}</strong>
                      <span>{user?.membershipTier || 'Maison Member'}</span>
                    </div>
                    <button type="button" onClick={() => goToPath('/user/profile')}>
                      Hồ sơ cá nhân
                    </button>
                    <button type="button" onClick={() => goToPath('/user/order')}>
                      Đơn hàng nội thất
                    </button>
                    {user?.role === 'admin' && (
                      <button type="button" onClick={() => goToPath('/admin')}>
                        ✦ Quản trị Atelier (Admin)
                      </button>
                    )}
                    <button
                      type="button"
                      className="is-danger"
                      onClick={() => {
                        logoutSession();
                        nav('/');
                      }}
                    >
                      Đăng xuất
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => goToPath('/login')}>
                      Đăng nhập hội viên
                    </button>
                    <button type="button" onClick={() => goToPath('/register')}>
                      Đăng ký tài khoản mới
                    </button>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              className="hm-icon-btn hm-cart-trigger pointer"
              onClick={() => setCartOpen(true)}
              aria-label="Giỏ hàng"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 7h12l1 13H5L6 7z" />
                <path d="M9 7V5a3 3 0 0 1 6 0v2" />
              </svg>
              {cartCount > 0 && <span className="hm-cart-badge">{cartCount}</span>}
            </button>

            <button
              type="button"
              className="hm-icon-btn hm-burger-btn pointer"
              aria-label="Mở menu điều hướng"
              onClick={() => setMobileMenuOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDE-OVER NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div className="hm-mnav">
          <div
            className="hm-mnav_backdrop"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="hm-mnav_panel">
            <div className="hm-mnav_head">
              <div>
                <strong>HAL MAISON</strong>
                <span>ATELIER NỘI THẤT CAO CẤP</span>
              </div>
              <button
                type="button"
                className="hm-mnav_close"
                onClick={() => setMobileMenuOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="hm-mnav_body">
              <button
                type="button"
                className="hm-mnav_search-trigger"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
              >
                🔍 Tìm sofa da Ý, bàn ăn gỗ óc chó...
              </button>

              <div className="hm-mnav_links">
                <button type="button" onClick={() => goToPath('/')}>
                  Trang chủ
                </button>
                <button type="button" onClick={() => goToPath('/shop/all')}>
                  Tất cả tuyệt tác nội thất
                </button>

                {menu.map((room) => {
                  const isExp = expandedRoom === room.path;
                  return (
                    <div className="hm-mnav_group" key={room.path}>
                      <div className="hm-mnav_group-row">
                        <button
                          type="button"
                          className="hm-mnav_group-main"
                          onClick={() => goToPath(`/shop/${room.path}`)}
                        >
                          {room.category}
                          <small>{room.subtitle}</small>
                        </button>
                        <button
                          type="button"
                          className="hm-mnav_group-toggle"
                          onClick={() =>
                            setExpandedRoom(isExp ? null : room.path)
                          }
                        >
                          {isExp ? '−' : '+'}
                        </button>
                      </div>
                      {isExp && (
                        <div className="hm-mnav_sublist">
                          {room.collection.map((sub) => (
                            <button
                              type="button"
                              key={sub.id}
                              onClick={() =>
                                goToPath(
                                  `/shop/${room.path}?subCategory=${sub.id}`
                                )
                              }
                            >
                              {sub.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <button type="button" onClick={() => goToPath('/address')}>
                  Hệ thống Flagship Showroom
                </button>
                <button type="button" onClick={() => goToPath('/news')}>
                  Tạp chí Kiến trúc
                </button>
                <button type="button" onClick={() => goToPath('/contacts')}>
                  Đặt lịch Tư vấn 1:1
                </button>
              </div>
            </div>

            <div className="hm-mnav_foot">
              {ctUserID ? (
                <>
                  <div className="hm-mnav_user">
                    <strong>{user?.name || user?.username}</strong>
                    <span>{user?.membershipTier || 'Maison Member'}</span>
                  </div>
                  <div className="hm-mnav_auth-btns">
                    <button
                      type="button"
                      className="hm-btn hm-btn-outline"
                      onClick={() => goToPath('/user/profile')}
                    >
                      Hồ sơ & Đơn hàng
                    </button>
                    {user?.role === 'admin' && (
                      <button
                        type="button"
                        className="hm-btn hm-btn-bronze"
                        onClick={() => goToPath('/admin')}
                      >
                        ✦ Quản trị Admin
                      </button>
                    )}
                    <button
                      type="button"
                      className="hm-mnav_logout"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logoutSession();
                        nav('/');
                      }}
                    >
                      Đăng xuất tài khoản
                    </button>
                  </div>
                </>
              ) : (
                <div className="hm-mnav_auth-btns">
                  <button
                    type="button"
                    className="hm-btn hm-btn-primary"
                    onClick={() => goToPath('/login')}
                  >
                    Đăng nhập hội viên
                  </button>
                  <button
                    type="button"
                    className="hm-btn hm-btn-outline"
                    onClick={() => goToPath('/register')}
                  >
                    Đăng ký tài khoản
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {searchOpen && (
        <Search
          searchKeyword={searchKeyword}
          setSearchKeyword={setSearchKeyword}
          setSearchControl={setSearchOpen}
        />
      )}

      {cartOpen && <Cart setCartControl={setCartOpen} />}
    </>
  );
};

export default Header;
