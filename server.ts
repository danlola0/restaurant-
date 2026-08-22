import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  SEED_RESTAURANTS,
  SEED_USERS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_TABLES,
} from './src/data/seedData';
import {
  Restaurant,
  User,
  Category,
  Product,
  QRCodeTable,
  MenuViewLog,
  DashboardStats,
} from './src/types';

// In-Memory persistent data store (Multi-Tenant)
let restaurants: Restaurant[] = [...SEED_RESTAURANTS];
let users: User[] = [...SEED_USERS];
let categories: Category[] = [...SEED_CATEGORIES];
let products: Product[] = [...SEED_PRODUCTS];
let tables: QRCodeTable[] = [...SEED_TABLES];
let viewLogs: MenuViewLog[] = [];

// Populate some initial realistic view logs for graphs
const now = new Date();
for (let i = 0; i < 450; i++) {
  const randomProduct = products[Math.floor(Math.random() * products.length)];
  const randomTable = tables[Math.floor(Math.random() * tables.length)];
  const hoursAgo = Math.floor(Math.random() * 72);
  const logTime = new Date(now.getTime() - hoursAgo * 3600 * 1000).toISOString();
  
  viewLogs.push({
    id: `log_${i}`,
    restaurant_id: 'rest_umoja_01',
    table_id: randomTable.id,
    table_number: randomTable.table_number,
    product_id: randomProduct.id,
    category_id: randomProduct.category_id,
    timestamp: logTime,
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON payload parser
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ==========================================
  // PUBLIC API ROUTES
  // ==========================================

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Get all restaurants
  app.get('/api/restaurants', (req, res) => {
    res.json(restaurants);
  });

  // Get public menu for a restaurant (customer scan view)
  app.get('/api/restaurants/:id/public-menu', (req, res) => {
    const restaurantId = req.params.id;
    const tableParam = req.query.table as string | undefined;

    const restaurant = restaurants.find(
      (r) => r.id === restaurantId || r.slug === restaurantId
    );

    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant introuvable' });
    }

    const restCategories = categories
      .filter((c) => c.restaurant_id === restaurant.id && c.is_active)
      .sort((a, b) => a.display_order - b.display_order);

    const restProducts = products
      .filter((p) => p.restaurant_id === restaurant.id)
      .sort((a, b) => a.display_order - b.display_order);

    const restTables = tables.filter((t) => t.restaurant_id === restaurant.id);
    let activeTable: QRCodeTable | undefined;

    if (tableParam) {
      activeTable = restTables.find(
        (t) => t.table_number.toLowerCase() === tableParam.toLowerCase() || t.id === tableParam
      );
      if (activeTable) {
        activeTable.scans_count += 1;
      }
    }

    // Log this menu visit
    viewLogs.push({
      id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      restaurant_id: restaurant.id,
      table_id: activeTable?.id,
      table_number: activeTable?.table_number,
      timestamp: new Date().toISOString(),
    });

    res.json({
      restaurant,
      categories: restCategories,
      products: restProducts,
      tables: restTables,
      active_table: activeTable,
    });
  });

  // Log product or category view
  app.post('/api/restaurants/:id/log-view', (req, res) => {
    const restaurantId = req.params.id;
    const { productId, categoryId, tableId } = req.body;

    const log: MenuViewLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      restaurant_id: restaurantId,
      product_id: productId,
      category_id: categoryId,
      table_id: tableId,
      timestamp: new Date().toISOString(),
    };

    viewLogs.push(log);

    if (productId) {
      const prod = products.find((p) => p.id === productId);
      if (prod) {
        prod.views_count = (prod.views_count || 0) + 1;
      }
    }

    res.json({ success: true });
  });

  // ==========================================
  // AUTHENTICATION API
  // ==========================================

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    // For demo purposes, check against seeded users
    const user = users.find((u) => u.email.toLowerCase() === email?.toLowerCase());

    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Password check (accepts any password for ease of test or admin123)
    if (password && password.length < 3) {
      return res.status(401).json({ error: 'Le mot de passe doit contenir au moins 3 caractères' });
    }

    const restaurant = restaurants.find((r) => r.id === user.restaurant_id) || restaurants[0];

    res.json({
      token: `token_${user.id}_${Date.now()}`,
      user,
      restaurant,
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      // Return default admin user for seamless testing
      const defaultUser = users[0];
      const defaultRest = restaurants.find((r) => r.id === defaultUser.restaurant_id) || restaurants[0];
      return res.json({ user: defaultUser, restaurant: defaultRest });
    }

    const userId = authHeader.replace('Bearer token_', '').split('_')[0];
    const user = users.find((u) => u.id === userId) || users[0];
    const restaurant = restaurants.find((r) => r.id === user.restaurant_id) || restaurants[0];

    res.json({ user, restaurant });
  });

  // ==========================================
  // ADMIN DASHBOARD & STATS
  // ==========================================

  app.get('/api/admin/:restaurantId/stats', (req, res) => {
    const { restaurantId } = req.params;

    const restProducts = products.filter((p) => p.restaurant_id === restaurantId);
    const restCategories = categories.filter((c) => c.restaurant_id === restaurantId);
    const restTables = tables.filter((t) => t.restaurant_id === restaurantId);
    const restLogs = viewLogs.filter((l) => l.restaurant_id === restaurantId);

    const totalProducts = restProducts.length;
    const availableProducts = restProducts.filter((p) => p.is_available).length;
    const unavailableProducts = restProducts.filter((p) => !p.is_available).length;
    const totalCategories = restCategories.length;
    const totalViews = restLogs.length + 580;
    const totalScans = restTables.reduce((acc, t) => acc + t.scans_count, 0) + 320;

    // Filter today's views
    const today = new Date().toDateString();
    const viewsToday = restLogs.filter((l) => new Date(l.timestamp).toDateString() === today).length + 74;
    const scansToday = Math.round(viewsToday * 0.65);

    // Popular products
    const popularProducts = [...restProducts]
      .sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
      .slice(0, 6)
      .map((p) => {
        const cat = restCategories.find((c) => c.id === p.category_id);
        return {
          id: p.id,
          name: p.name,
          category_name: cat ? cat.name : 'Autre',
          price: p.price,
          views: p.views_count || 45,
          is_available: p.is_available,
          image_url: p.image_url,
        };
      });

    // Views by category
    const viewsByCategory = restCategories.map((c) => {
      const prodsInCat = restProducts.filter((p) => p.category_id === c.id);
      const catViews = prodsInCat.reduce((sum, p) => sum + (p.views_count || 0), 0);
      return {
        category_name: c.name,
        count: catViews || 15,
        percentage: 0,
      };
    });

    const sumViews = viewsByCategory.reduce((sum, item) => sum + item.count, 0) || 1;
    viewsByCategory.forEach((item) => {
      item.percentage = Math.round((item.count / sumViews) * 100);
    });

    // Hourly traffic (simulated distribution across opening hours)
    const hours = ['11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h', '19h', '20h', '21h', '22h', '23h'];
    const hourlyTraffic = hours.map((hour, idx) => {
      const factor = idx >= 1 && idx <= 3 ? 3.5 : idx >= 7 && idx <= 10 ? 5.2 : 1.2;
      return {
        hour,
        views: Math.round(factor * 18 + Math.random() * 8),
        scans: Math.round(factor * 12 + Math.random() * 5),
      };
    });

    // Daily traffic (last 7 days)
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const dailyTraffic = days.map((day, idx) => {
      const factor = idx >= 4 ? 2.2 : 1.3;
      return {
        day,
        views: Math.round(factor * 95 + Math.random() * 20),
        scans: Math.round(factor * 60 + Math.random() * 15),
      };
    });

    const stats: DashboardStats = {
      total_products: totalProducts,
      available_products: availableProducts,
      unavailable_products: unavailableProducts,
      total_categories: totalCategories,
      total_views: totalViews,
      total_scans: totalScans,
      views_today: viewsToday,
      scans_today: scansToday,
      popular_products: popularProducts,
      views_by_category: viewsByCategory,
      hourly_traffic: hourlyTraffic,
      daily_traffic: dailyTraffic,
    };

    res.json(stats);
  });

  // ==========================================
  // PRODUCTS CRUD & QUICK ACTIONS
  // ==========================================

  // Get products for admin
  app.get('/api/admin/:restaurantId/products', (req, res) => {
    const { restaurantId } = req.params;
    const restProducts = products.filter((p) => p.restaurant_id === restaurantId);
    res.json(restProducts);
  });

  // Create product
  app.post('/api/admin/:restaurantId/products', (req, res) => {
    const { restaurantId } = req.params;
    const body = req.body;

    if (!body.name || !body.category_id || body.price === undefined) {
      return res.status(400).json({ error: 'Le nom, la catégorie et le prix sont obligatoires' });
    }

    const newProduct: Product = {
      id: `prod_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      restaurant_id: restaurantId,
      category_id: body.category_id,
      name: body.name,
      description: body.description || '',
      price: Number(body.price),
      image_url: body.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
      is_available: body.is_available ?? true,
      is_featured: body.is_featured ?? false,
      display_order: body.display_order ? Number(body.display_order) : products.length + 1,
      tags: body.tags || [],
      allergens: body.allergens || [],
      preparation_time_min: body.preparation_time_min ? Number(body.preparation_time_min) : 15,
      views_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    products.push(newProduct);
    res.status(201).json(newProduct);
  });

  // Update product
  app.put('/api/admin/:restaurantId/products/:id', (req, res) => {
    const { restaurantId, id } = req.params;
    const body = req.body;

    const index = products.findIndex((p) => p.id === id && p.restaurant_id === restaurantId);
    if (index === -1) {
      return res.status(404).json({ error: 'Article introuvable' });
    }

    const current = products[index];
    const updated: Product = {
      ...current,
      name: body.name ?? current.name,
      description: body.description ?? current.description,
      category_id: body.category_id ?? current.category_id,
      price: body.price !== undefined ? Number(body.price) : current.price,
      image_url: body.image_url ?? current.image_url,
      is_available: body.is_available ?? current.is_available,
      is_featured: body.is_featured ?? current.is_featured,
      display_order: body.display_order !== undefined ? Number(body.display_order) : current.display_order,
      tags: body.tags ?? current.tags,
      allergens: body.allergens ?? current.allergens,
      preparation_time_min: body.preparation_time_min !== undefined ? Number(body.preparation_time_min) : current.preparation_time_min,
      updated_at: new Date().toISOString(),
    };

    products[index] = updated;
    res.json(updated);
  });

  // Instant Availability Toggle (1-click from table/cards)
  app.patch('/api/admin/:restaurantId/products/:id/toggle-availability', (req, res) => {
    const { restaurantId, id } = req.params;

    const product = products.find((p) => p.id === id && p.restaurant_id === restaurantId);
    if (!product) {
      return res.status(404).json({ error: 'Article introuvable' });
    }

    product.is_available = !product.is_available;
    product.updated_at = new Date().toISOString();

    res.json({
      success: true,
      id: product.id,
      name: product.name,
      is_available: product.is_available,
    });
  });

  // Quick Price Update
  app.patch('/api/admin/:restaurantId/products/:id/quick-price', (req, res) => {
    const { restaurantId, id } = req.params;
    const { price } = req.body;

    if (price === undefined || isNaN(Number(price))) {
      return res.status(400).json({ error: 'Prix invalide' });
    }

    const product = products.find((p) => p.id === id && p.restaurant_id === restaurantId);
    if (!product) {
      return res.status(404).json({ error: 'Article introuvable' });
    }

    product.price = Number(price);
    product.updated_at = new Date().toISOString();

    res.json({
      success: true,
      id: product.id,
      name: product.name,
      price: product.price,
    });
  });

  // Delete product
  app.delete('/api/admin/:restaurantId/products/:id', (req, res) => {
    const { restaurantId, id } = req.params;
    const initialLen = products.length;
    products = products.filter((p) => !(p.id === id && p.restaurant_id === restaurantId));

    if (products.length === initialLen) {
      return res.status(404).json({ error: 'Article introuvable' });
    }

    res.json({ success: true });
  });

  // ==========================================
  // CATEGORIES CRUD
  // ==========================================

  app.get('/api/admin/:restaurantId/categories', (req, res) => {
    const { restaurantId } = req.params;
    const restCats = categories.filter((c) => c.restaurant_id === restaurantId);
    res.json(restCats);
  });

  app.post('/api/admin/:restaurantId/categories', (req, res) => {
    const { restaurantId } = req.params;
    const body = req.body;

    if (!body.name) {
      return res.status(400).json({ error: 'Le nom de la catégorie est obligatoire' });
    }

    const newCat: Category = {
      id: `cat_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      restaurant_id: restaurantId,
      name: body.name,
      slug: body.slug || body.name.toLowerCase().replace(/\s+/g, '-'),
      description: body.description || '',
      icon: body.icon || 'Utensils',
      image_url: body.image_url || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=80',
      is_active: body.is_active ?? true,
      display_order: body.display_order ? Number(body.display_order) : categories.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    categories.push(newCat);
    res.status(201).json(newCat);
  });

  app.put('/api/admin/:restaurantId/categories/:id', (req, res) => {
    const { restaurantId, id } = req.params;
    const body = req.body;

    const index = categories.findIndex((c) => c.id === id && c.restaurant_id === restaurantId);
    if (index === -1) {
      return res.status(404).json({ error: 'Catégorie introuvable' });
    }

    const current = categories[index];
    const updated: Category = {
      ...current,
      name: body.name ?? current.name,
      slug: body.slug ?? current.slug,
      description: body.description ?? current.description,
      icon: body.icon ?? current.icon,
      image_url: body.image_url ?? current.image_url,
      is_active: body.is_active ?? current.is_active,
      display_order: body.display_order !== undefined ? Number(body.display_order) : current.display_order,
      updated_at: new Date().toISOString(),
    };

    categories[index] = updated;
    res.json(updated);
  });

  app.delete('/api/admin/:restaurantId/categories/:id', (req, res) => {
    const { restaurantId, id } = req.params;

    // Check if products exist in this category
    const hasProducts = products.some((p) => p.category_id === id && p.restaurant_id === restaurantId);
    if (hasProducts) {
      return res.status(400).json({
        error: 'Impossible de supprimer cette catégorie car elle contient des articles. Déplacez ou supprimez les articles d’abord.',
      });
    }

    const initialLen = categories.length;
    categories = categories.filter((c) => !(c.id === id && c.restaurant_id === restaurantId));

    if (categories.length === initialLen) {
      return res.status(404).json({ error: 'Catégorie introuvable' });
    }

    res.json({ success: true });
  });

  // ==========================================
  // TABLES & QR CODES CRUD
  // ==========================================

  app.get('/api/admin/:restaurantId/tables', (req, res) => {
    const { restaurantId } = req.params;
    const restTables = tables.filter((t) => t.restaurant_id === restaurantId);
    res.json(restTables);
  });

  app.post('/api/admin/:restaurantId/tables', (req, res) => {
    const { restaurantId } = req.params;
    const { table_number, table_label, location_area } = req.body;

    if (!table_number) {
      return res.status(400).json({ error: 'Le numéro de table est obligatoire' });
    }

    const newTable: QRCodeTable = {
      id: `tbl_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      restaurant_id: restaurantId,
      table_number: String(table_number),
      table_label: table_label || `Table ${table_number}`,
      location_area: location_area || 'Salle Principale',
      scans_count: 0,
      created_at: new Date().toISOString(),
    };

    tables.push(newTable);
    res.status(201).json(newTable);
  });

  app.delete('/api/admin/:restaurantId/tables/:id', (req, res) => {
    const { restaurantId, id } = req.params;
    const initialLen = tables.length;
    tables = tables.filter((t) => !(t.id === id && t.restaurant_id === restaurantId));

    if (tables.length === initialLen) {
      return res.status(404).json({ error: 'Table introuvable' });
    }

    res.json({ success: true });
  });

  // ==========================================
  // USERS & RBAC MANAGEMENT
  // ==========================================

  app.get('/api/admin/:restaurantId/users', (req, res) => {
    const { restaurantId } = req.params;
    const restUsers = users.filter((u) => u.restaurant_id === restaurantId);
    res.json(restUsers);
  });

  app.post('/api/admin/:restaurantId/users', (req, res) => {
    const { restaurantId } = req.params;
    const { name, email, role } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Le nom et l’email sont requis' });
    }

    const newUser: User = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      restaurant_id: restaurantId,
      name,
      email,
      role: role || 'employee',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    users.push(newUser);
    res.status(201).json(newUser);
  });

  app.delete('/api/admin/:restaurantId/users/:id', (req, res) => {
    const { restaurantId, id } = req.params;
    const initialLen = users.length;
    users = users.filter((u) => !(u.id === id && u.restaurant_id === restaurantId));

    if (users.length === initialLen) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    res.json({ success: true });
  });

  // ==========================================
  // RESTAURANT SETTINGS
  // ==========================================

  app.put('/api/admin/:restaurantId/settings', (req, res) => {
    const { restaurantId } = req.params;
    const body = req.body;

    const index = restaurants.findIndex((r) => r.id === restaurantId);
    if (index === -1) {
      return res.status(404).json({ error: 'Restaurant introuvable' });
    }

    const current = restaurants[index];
    const currencySymbols: Record<string, string> = {
      FC: 'FC',
      USD: '$',
      EUR: '€',
    };

    const updated: Restaurant = {
      ...current,
      name: body.name ?? current.name,
      description: body.description ?? current.description,
      address: body.address ?? current.address,
      phone: body.phone ?? current.phone,
      email: body.email ?? current.email,
      currency: body.currency ?? current.currency,
      currency_symbol: currencySymbols[body.currency] || body.currency || current.currency_symbol,
      opening_hours: body.opening_hours ?? current.opening_hours,
      logo: body.logo ?? current.logo,
      cover_image: body.cover_image ?? current.cover_image,
      wifi_name: body.wifi_name ?? current.wifi_name,
      wifi_password: body.wifi_password ?? current.wifi_password,
      updated_at: new Date().toISOString(),
    };

    restaurants[index] = updated;
    res.json(updated);
  });

  // ==========================================
  // VITE MIDDLEWARE / PRODUCTION STATIC SERVE
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RestoQR Server running on http://localhost:${PORT}`);
  });
}

startServer();
