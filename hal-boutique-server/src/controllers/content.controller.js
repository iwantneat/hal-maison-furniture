import { getDB } from '../models/store.model.js';

export async function getHomeContent(_req, res, next) {
  try {
    const db = await getDB();
    const featuredProducts = db.products.filter((p) => p.isFeatured).slice(0, 6);
    const showcaseByRoom = db.categories.map((cat) => ({
      category: cat,
      products: db.products.filter((p) => p.category === cat.id).slice(0, 3),
    }));

    return res.json({
      status: 200,
      data: {
        hero: {
          eyebrow: 'BESPOKE ITALIAN & ARCHITECTURAL LIVING',
          title: 'Kiến Tạo Không Gian Sống Độc Bản Vượt Thời Gian',
          description:
            'Tinh tuyển những tuyệt tác nội thất chế tác từ da bò Full-grain vùng Tuscany, gỗ Óc Chó Bắc Mỹ hạng FAS và đá cẩm thạch Carrara tự nhiên — dành riêng cho Biệt thự, Penthouse và Dinh thự đương đại.',
          primaryImg: '/images/furniture/hero-living.jpg',
          secondaryImgs: [
            '/images/furniture/sofa-leather.jpg',
            '/images/furniture/dining-walnut.jpg',
          ],
          stats: [
            { value: '10 Năm', label: 'Bảo hành kết cấu khung gỗ quý' },
            { value: '100%', label: 'Da thuộc thảo mộc & đá tự nhiên' },
            { value: 'White-Glove', label: 'Giao lắp tận nơi bởi nghệ nhân' },
          ],
        },
        categories: db.categories.map((cat) => ({
          ...cat,
          productCount: db.products.filter((p) => p.category === cat.id).length,
        })),
        collections: db.collections,
        featuredProducts,
        showcaseByRoom,
        articles: db.articles.slice(0, 3),
        showrooms: db.showrooms,
        vouchers: db.vouchers,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getArticles(_req, res, next) {
  try {
    const db = await getDB();
    return res.json({
      status: 200,
      data: db.articles,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getArticleById(req, res, next) {
  try {
    const db = await getDB();
    const article = db.articles.find((a) => a.id === req.params.id);
    if (!article) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy bài viết.',
      });
    }
    return res.json({
      status: 200,
      data: article,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getShowrooms(_req, res, next) {
  try {
    const db = await getDB();
    return res.json({
      status: 200,
      data: db.showrooms,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getVouchers(_req, res, next) {
  try {
    const db = await getDB();
    return res.json({
      status: 200,
      data: (db.vouchers || []).filter((v) => v.isActive !== false),
    });
  } catch (err) {
    return next(err);
  }
}
