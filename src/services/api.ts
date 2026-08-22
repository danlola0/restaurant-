import {
  Restaurant,
  Category,
  Product,
  QRCodeTable,
  User,
  DashboardStats,
  PublicMenuResponse,
} from '../types';

const API_BASE = '/api';

export const api = {
  // Public Menu
  async getPublicMenu(restaurantId: string, table?: string): Promise<PublicMenuResponse> {
    const query = table ? `?table=${encodeURIComponent(table)}` : '';
    const res = await fetch(`${API_BASE}/restaurants/${restaurantId}/public-menu${query}`);
    if (!res.ok) throw new Error('Impossible de charger le menu');
    return res.json();
  },

  async logView(restaurantId: string, data: { productId?: string; categoryId?: string; tableId?: string }): Promise<void> {
    try {
      await fetch(`${API_BASE}/restaurants/${restaurantId}/log-view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Log view failed', e);
    }
  },

  async getRestaurants(): Promise<Restaurant[]> {
    const res = await fetch(`${API_BASE}/restaurants`);
    if (!res.ok) throw new Error('Impossible de charger les restaurants');
    return res.json();
  },

  // Auth
  async login(email: string, password?: string): Promise<{ token: string; user: User; restaurant: Restaurant }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Échec de connexion' }));
      throw new Error(err.error || 'Identifiants invalides');
    }
    return res.json();
  },

  async getMe(token?: string): Promise<{ user: User; restaurant: Restaurant }> {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/auth/me`, { headers });
    if (!res.ok) throw new Error('Session expirée');
    return res.json();
  },

  // Admin Stats
  async getDashboardStats(restaurantId: string): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/stats`);
    if (!res.ok) throw new Error('Impossible de charger les statistiques');
    return res.json();
  },

  // Products
  async getProducts(restaurantId: string): Promise<Product[]> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/products`);
    if (!res.ok) throw new Error('Impossible de charger les articles');
    return res.json();
  },

  async createProduct(restaurantId: string, product: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erreur lors de la création' }));
      throw new Error(err.error);
    }
    return res.json();
  },

  async updateProduct(restaurantId: string, id: string, product: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erreur lors de la mise à jour' }));
      throw new Error(err.error);
    }
    return res.json();
  },

  async toggleAvailability(restaurantId: string, id: string): Promise<{ success: boolean; id: string; is_available: boolean }> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/products/${id}/toggle-availability`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error('Impossible de modifier la disponibilité');
    return res.json();
  },

  async quickUpdatePrice(restaurantId: string, id: string, price: number): Promise<{ success: boolean; price: number }> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/products/${id}/quick-price`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price }),
    });
    if (!res.ok) throw new Error('Impossible de modifier le prix');
    return res.json();
  },

  async deleteProduct(restaurantId: string, id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/products/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Impossible de supprimer l’article');
  },

  // Categories
  async getCategories(restaurantId: string): Promise<Category[]> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/categories`);
    if (!res.ok) throw new Error('Impossible de charger les catégories');
    return res.json();
  },

  async createCategory(restaurantId: string, category: Partial<Category>): Promise<Category> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(category),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erreur création catégorie' }));
      throw new Error(err.error);
    }
    return res.json();
  },

  async updateCategory(restaurantId: string, id: string, category: Partial<Category>): Promise<Category> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(category),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erreur mise à jour catégorie' }));
      throw new Error(err.error);
    }
    return res.json();
  },

  async deleteCategory(restaurantId: string, id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/categories/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erreur suppression catégorie' }));
      throw new Error(err.error || 'Impossible de supprimer cette catégorie');
    }
  },

  // Tables
  async getTables(restaurantId: string): Promise<QRCodeTable[]> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/tables`);
    if (!res.ok) throw new Error('Impossible de charger les tables');
    return res.json();
  },

  async createTable(restaurantId: string, table: Partial<QRCodeTable>): Promise<QRCodeTable> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/tables`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(table),
    });
    if (!res.ok) throw new Error('Erreur création table');
    return res.json();
  },

  async deleteTable(restaurantId: string, id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/tables/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Erreur suppression table');
  },

  // Users
  async getUsers(restaurantId: string): Promise<User[]> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/users`);
    if (!res.ok) throw new Error('Impossible de charger les utilisateurs');
    return res.json();
  },

  async createUser(restaurantId: string, user: Partial<User>): Promise<User> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!res.ok) throw new Error('Erreur ajout utilisateur');
    return res.json();
  },

  async deleteUser(restaurantId: string, id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/users/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Erreur suppression utilisateur');
  },

  // Settings
  async updateSettings(restaurantId: string, settings: Partial<Restaurant>): Promise<Restaurant> {
    const res = await fetch(`${API_BASE}/admin/${restaurantId}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!res.ok) throw new Error('Erreur sauvegarde paramètres');
    return res.json();
  },
};
