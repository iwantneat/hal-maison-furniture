-- ============================================================================
-- HAL MAISON — Luxury Furniture E-Commerce PostgreSQL Schema (PostgreSQL 14+)
-- ============================================================================

CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(64) PRIMARY KEY,
    name TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    banner TEXT,
    sub_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS collections (
    id VARCHAR(64) PRIMARY KEY,
    title TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    img TEXT,
    url TEXT,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    sku VARCHAR(64) UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category_id VARCHAR(64) NOT NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    category_name TEXT NOT NULL,
    sub_category VARCHAR(64),
    collection_id VARCHAR(64),
    collection_name TEXT,
    designer TEXT,
    origin TEXT,
    material TEXT,
    dimensions TEXT,
    warranty TEXT,
    lead_time TEXT,
    price BIGINT NOT NULL CHECK (price >= 0),
    original_price BIGINT,
    variants JSONB NOT NULL DEFAULT '[]'::jsonb,
    img JSONB NOT NULL DEFAULT '[]'::jsonb,
    warehouse INT NOT NULL DEFAULT 0 CHECK (warehouse >= 0),
    rating NUMERIC(3, 1) NOT NULL DEFAULT 5.0,
    review_count INT NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_new_arrival BOOLEAN NOT NULL DEFAULT TRUE,
    description TEXT,
    highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_collection ON products(collection_id);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);

CREATE TABLE IF NOT EXISTS product_reviews (
    id VARCHAR(64) PRIMARY KEY,
    product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    author TEXT NOT NULL,
    role_label TEXT,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_date VARCHAR(32),
    comment TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON product_reviews(product_id);

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT,
    sex VARCHAR(16),
    birthday VARCHAR(32),
    email VARCHAR(255),
    phone_number VARCHAR(32),
    address TEXT,
    avatar TEXT,
    role VARCHAR(24) NOT NULL DEFAULT 'user',
    membership_tier VARCHAR(64) NOT NULL DEFAULT 'Maison Member',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS vouchers (
    code VARCHAR(64) PRIMARY KEY,
    description TEXT,
    discount_type VARCHAR(16) NOT NULL DEFAULT 'percent',
    value BIGINT NOT NULL,
    max_discount BIGINT NOT NULL,
    min_order BIGINT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64),
    customer_name TEXT NOT NULL,
    customer_phone VARCHAR(32),
    customer_email VARCHAR(255),
    address TEXT NOT NULL,
    note TEXT,
    order_day VARCHAR(32),
    delivery_date VARCHAR(64),
    order_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    payment_method VARCHAR(32) DEFAULT 'cod_deposit',
    payment_status VARCHAR(32) DEFAULT 'deposit_pending',
    delivery_service VARCHAR(32) DEFAULT 'white_glove',
    voucher_code VARCHAR(64),
    subtotal BIGINT NOT NULL DEFAULT 0,
    discount_amount BIGINT NOT NULL DEFAULT 0,
    total_order BIGINT NOT NULL DEFAULT 0,
    admin_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(64),
    sku VARCHAR(64),
    category VARCHAR(64),
    title TEXT NOT NULL,
    img TEXT,
    variant TEXT,
    price BIGINT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    subtotal BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS consultations (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64),
    full_name TEXT NOT NULL,
    phone VARCHAR(32) NOT NULL,
    email VARCHAR(255),
    showroom_id VARCHAR(64),
    space_type TEXT,
    budget_range TEXT,
    preferred_date VARCHAR(64),
    message TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'new',
    assigned_architect TEXT NOT NULL DEFAULT '',
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultations_status ON consultations(status);

CREATE TABLE IF NOT EXISTS articles (
    id VARCHAR(64) PRIMARY KEY,
    category TEXT,
    title TEXT NOT NULL,
    publish_date VARCHAR(32),
    read_time VARCHAR(32),
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    img TEXT,
    excerpt TEXT,
    content JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS showrooms (
    id VARCHAR(64) PRIMARY KEY,
    city TEXT,
    name TEXT NOT NULL,
    badge TEXT,
    address TEXT,
    phone VARCHAR(64),
    hotline VARCHAR(64),
    hours TEXT,
    img TEXT,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL DEFAULT 0
);
