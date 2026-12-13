import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';

const NewProductList = ({ showcaseByRoom = [] }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentRoom = showcaseByRoom[activeIdx];

  return (
    <section className="hm-room-showcase">
      <div className="hm-container">
        <div className="hm-section-head">
          <span className="hm-eyebrow">ARCHITECTURAL HARMONY</span>
          <h2>Gợi Ý Phối Hợp Đồng Bộ Không Gian</h2>
          <p>Lựa chọn không gian để khám phá các thiết kế được chế tác đồng điệu về vật liệu và tỷ lệ.</p>
        </div>

        {showcaseByRoom.length > 0 && (
          <>
            <div className="hm-room-tabs">
              {showcaseByRoom.map((entry, idx) => (
                <button
                  type="button"
                  key={entry.category.id}
                  className={`hm-room-tab pointer ${idx === activeIdx ? 'is-active' : ''}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  {entry.category.name}
                </button>
              ))}
            </div>

            {currentRoom && (
              <div className="hm-room-panel">
                <div className="hm-room-panel_banner">
                  <img
                    src={currentRoom.category.banner}
                    alt={currentRoom.category.name}
                  />
                  <div className="hm-room-panel_caption">
                    <span>{currentRoom.category.subtitle}</span>
                    <h3>{currentRoom.category.name}</h3>
                    <p>{currentRoom.category.description}</p>
                    <Link
                      to={`/shop/${currentRoom.category.id}`}
                      className="hm-btn hm-btn-bronze"
                    >
                      Xem trọn bộ {currentRoom.category.name}
                    </Link>
                  </div>
                </div>

                <div className="hm-product-grid-3">
                  {currentRoom.products.map((prod) => (
                    <ProductCard product={prod} key={prod._id} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className="hm-craft-banner">
          <div className="hm-craft-banner_item">
            <strong>01. Da Bò Full-Grain Tuscany</strong>
            <p>Thuộc thảo mộc tự nhiên từ những xưởng da lâu đời tại Ý, giữ nguyên bề mặt thở tự nhiên và lên nước bóng sang trọng theo thời gian.</p>
          </div>
          <div className="hm-craft-banner_item">
            <strong>02. Gỗ Óc Chó Bắc Mỹ Hạng FAS</strong>
            <p>Tuyển chọn phách gỗ vân cuộn sóng sấy chuẩn độ ẩm 10–12%, hoàn thiện dầu thực vật Rubio Monocoat không VOC an toàn tuyệt đối.</p>
          </div>
          <div className="hm-craft-banner_item">
            <strong>03. Đá Cẩm Thạch & Travertine Nguyên Phiến</strong>
            <p>Khai thác trực tiếp từ mỏ Carrara và Tivoli (Italia), mỗi mặt bàn sở hữu hệ vân khoáng chất độc bản không trùng lặp.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewProductList;
