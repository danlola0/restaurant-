import React, { useState, useEffect, useCallback } from 'react';
import {
  Restaurant,
  Category,
  Product,
  QRCodeTable,
  User,
  DashboardStats,
} from './types';
import { api } from './services/api';
import { Navbar } from './components/common/Navbar';
import { ToastContainer, ToastMessage } from './components/common/Toast';
import { PublicMenuView } from './components/menu/PublicMenuView';
import { AdminLayout, AdminTab } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ProductManagement } from './components/admin/ProductManagement';
import { ProductFormModal } from './components/admin/ProductFormModal';
import { CategoryManagement } from './components/admin/CategoryManagement';
import { QRCodeGenerator } from './components/admin/QRCodeGenerator';
import { RestaurantSettings } from './components/admin/RestaurantSettings';
import { UserManagement } from './components/admin/UserManagement';
import { AdminLogin } from './components/admin/AdminLogin';
import { formatPrice } from './utils/format';

export default function App() {
  // Navigation & View State
  const [currentView, setCurrentView] = useState<'menu' | 'admin'>('menu');
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');

  // Core Data
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [currentRestaurant, setCurrentRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tables, setTables] = useState<QRCodeTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<QRCodeTable | null>(null);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);

  // Auth
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Modals & Forms
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Initial Load: Fetch Restaurants & Default Restaurant Menu
  useEffect(() => {
    const init = async () => {
      try {
        setIsLoading(true);
        const rests = await api.getRestaurants();
        setRestaurants(rests);

        if (rests.length > 0) {
          const firstRest = rests[0];
          setCurrentRestaurant(firstRest);

          // Check URL search params for table
          const params = new URLSearchParams(window.location.search);
          const tableParam = params.get('table');

          const menuData = await api.getPublicMenu(firstRest.id, tableParam || undefined);
          setCategories(menuData.categories);
          setProducts(menuData.products);
          setTables(menuData.tables);
          if (menuData.active_table) {
            setSelectedTable(menuData.active_table);
          }

          // Load Admin stats & users
          try {
            const stats = await api.getDashboardStats(firstRest.id);
            setDashboardStats(stats);
            const authInfo = await api.getMe();
            setCurrentUser(authInfo.user);
            const users = await api.getUsers(firstRest.id);
            setUsersList(users);
          } catch (e) {
            console.warn('Admin background fetch warning', e);
          }
        }
      } catch (err) {
        console.error('Initialization error:', err);
        addToast({
          type: 'error',
          title: 'Erreur de chargement',
          message: 'Impossible de charger les données du restaurant',
        });
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, [addToast]);

  // Handle Restaurant Switching
  const handleSelectRestaurant = async (rest: Restaurant) => {
    try {
      setIsLoading(true);
      setCurrentRestaurant(rest);
      setSelectedTable(null);

      const menuData = await api.getPublicMenu(rest.id);
      setCategories(menuData.categories);
      setProducts(menuData.products);
      setTables(menuData.tables);

      const stats = await api.getDashboardStats(rest.id);
      setDashboardStats(stats);

      const users = await api.getUsers(rest.id);
      setUsersList(users);

      addToast({
        type: 'info',
        title: 'Restaurant sélectionné',
        message: rest.name,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // PRODUCT ACTIONS
  // ==========================================

  const handleToggleAvailability = async (productId: string) => {
    if (!currentRestaurant) return;
    try {
      const res = await api.toggleAvailability(currentRestaurant.id, productId);
      
      // Update local products state
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, is_available: res.is_available } : p))
      );

      // Update dashboard stats if loaded
      if (dashboardStats) {
        setDashboardStats((prev) => {
          if (!prev) return null;
          const isNowAvailable = res.is_available;
          return {
            ...prev,
            available_products: prev.available_products + (isNowAvailable ? 1 : -1),
            unavailable_products: prev.unavailable_products + (isNowAvailable ? -1 : 1),
            popular_products: prev.popular_products.map((p) =>
              p.id === productId ? { ...p, is_available: isNowAvailable } : p
            ),
          };
        });
      }

      const prodName = products.find((p) => p.id === productId)?.name || 'L’article';

      addToast({
        type: res.is_available ? 'success' : 'info',
        title: res.is_available ? 'Article disponible' : 'Article indisponible',
        message: `"${prodName}" est désormais ${res.is_available ? '🟢 disponible' : '🔴 indisponible (rupture)'} sur le menu public.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message || 'Impossible de modifier la disponibilité',
      });
    }
  };

  const handleQuickUpdatePrice = async (productId: string, newPrice: number) => {
    if (!currentRestaurant) return;
    try {
      const res = await api.quickUpdatePrice(currentRestaurant.id, productId, newPrice);
      
      // Update local products state
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, price: res.price } : p))
      );

      // Update dashboard stats
      if (dashboardStats) {
        setDashboardStats((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            popular_products: prev.popular_products.map((p) =>
              p.id === productId ? { ...p, price: res.price } : p
            ),
          };
        });
      }

      const prodName = products.find((p) => p.id === productId)?.name || 'L’article';

      addToast({
        type: 'success',
        title: 'Prix mis à jour en direct',
        message: `Nouveau prix pour "${prodName}" : ${formatPrice(res.price, currentRestaurant.currency)}`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur de prix',
        message: err.message || 'Impossible de modifier le prix',
      });
    }
  };

  const handleSaveProduct = async (productData: Partial<Product>) => {
    if (!currentRestaurant) return;
    try {
      if (editingProduct) {
        const updated = await api.updateProduct(currentRestaurant.id, editingProduct.id, productData);
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        addToast({
          type: 'success',
          title: 'Article modifié',
          message: `"${updated.name}" a été mis à jour avec succès.`,
        });
      } else {
        const created = await api.createProduct(currentRestaurant.id, productData);
        setProducts((prev) => [...prev, created]);
        if (dashboardStats) {
          setDashboardStats((prev) =>
            prev ? { ...prev, total_products: prev.total_products + 1, available_products: prev.available_products + 1 } : null
          );
        }
        addToast({
          type: 'success',
          title: 'Article créé',
          message: `"${created.name}" a été ajouté à la carte.`,
        });
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message || 'Erreur lors de l’enregistrement de l’article',
      });
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!currentRestaurant) return;
    try {
      await api.deleteProduct(currentRestaurant.id, productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (dashboardStats) {
        setDashboardStats((prev) =>
          prev ? { ...prev, total_products: Math.max(0, prev.total_products - 1) } : null
        );
      }
      addToast({
        type: 'info',
        title: 'Article supprimé',
        message: 'L’article a été retiré du menu.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message || 'Impossible de supprimer l’article',
      });
    }
  };

  // ==========================================
  // CATEGORY ACTIONS
  // ==========================================

  const handleAddCategory = async (data: Partial<Category>) => {
    if (!currentRestaurant) return;
    try {
      const created = await api.createCategory(currentRestaurant.id, data);
      setCategories((prev) => [...prev, created]);
      addToast({
        type: 'success',
        title: 'Catégorie ajoutée',
        message: `"${created.name}" est disponible sur le menu.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message || 'Erreur création catégorie',
      });
    }
  };

  const handleUpdateCategory = async (id: string, data: Partial<Category>) => {
    if (!currentRestaurant) return;
    try {
      const updated = await api.updateCategory(currentRestaurant.id, id, data);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      addToast({
        type: 'success',
        title: 'Catégorie mise à jour',
        message: `"${updated.name}" modifiée avec succès.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message,
      });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!currentRestaurant) return;
    try {
      await api.deleteCategory(currentRestaurant.id, id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      addToast({
        type: 'info',
        title: 'Catégorie supprimée',
        message: 'La catégorie a été supprimée.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message,
      });
    }
  };

  // ==========================================
  // TABLE & QR ACTIONS
  // ==========================================

  const handleAddTable = async (data: Partial<QRCodeTable>) => {
    if (!currentRestaurant) return;
    try {
      const created = await api.createTable(currentRestaurant.id, data);
      setTables((prev) => [...prev, created]);
      addToast({
        type: 'success',
        title: 'Table créée',
        message: `QR Code généré pour la ${created.table_label}.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message,
      });
    }
  };

  const handleDeleteTable = async (id: string) => {
    if (!currentRestaurant) return;
    try {
      await api.deleteTable(currentRestaurant.id, id);
      setTables((prev) => prev.filter((t) => t.id !== id));
      addToast({
        type: 'info',
        title: 'Table supprimée',
        message: 'La table a été retirée.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message,
      });
    }
  };

  // ==========================================
  // USER ACTIONS
  // ==========================================

  const handleAddUser = async (data: Partial<User>) => {
    if (!currentRestaurant) return;
    try {
      const created = await api.createUser(currentRestaurant.id, data);
      setUsersList((prev) => [...prev, created]);
      addToast({
        type: 'success',
        title: 'Collaborateur ajouté',
        message: `Accès créé pour ${created.name} (${created.role}).`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message,
      });
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!currentRestaurant) return;
    try {
      await api.deleteUser(currentRestaurant.id, id);
      setUsersList((prev) => prev.filter((u) => u.id !== id));
      addToast({
        type: 'info',
        title: 'Utilisateur supprimé',
        message: 'L’accès a été révoqué.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message,
      });
    }
  };

  // ==========================================
  // SETTINGS ACTIONS
  // ==========================================

  const handleSaveSettings = async (settings: Partial<Restaurant>) => {
    if (!currentRestaurant) return;
    try {
      const updated = await api.updateSettings(currentRestaurant.id, settings);
      setCurrentRestaurant(updated);
      setRestaurants((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      addToast({
        type: 'success',
        title: 'Paramètres enregistrés',
        message: 'Identité et devise du restaurant mises à jour.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Erreur',
        message: err.message,
      });
    }
  };

  // Log product consultation
  const handleProductViewed = (productId: string) => {
    if (!currentRestaurant) return;
    api.logView(currentRestaurant.id, {
      productId,
      tableId: selectedTable?.id,
    });
  };

  if (isLoading || !currentRestaurant) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100 p-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center animate-pulse mb-3">
          <div className="w-6 h-6 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        </div>
        <p className="text-sm font-semibold text-white">Chargement du menu RestoQR...</p>
        <p className="text-xs text-slate-400 mt-1">Connexion aux services en cours</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-amber-500 selection:text-slate-950">
      {/* Universal Top Bar */}
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        restaurants={restaurants}
        currentRestaurant={currentRestaurant}
        onSelectRestaurant={handleSelectRestaurant}
        tables={tables}
        selectedTable={selectedTable}
        onSelectTable={(tbl) => {
          setSelectedTable(tbl);
          if (tbl) {
            addToast({
              type: 'info',
              title: `Scan Table ${tbl.table_number}`,
              message: `Vue client simulée depuis ${tbl.location_area}`,
            });
          }
        }}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={() => {
          setCurrentUser(null);
          addToast({
            type: 'info',
            title: 'Déconnexion',
            message: 'Vous êtes en mode visiteur public',
          });
        }}
      />

      {/* Main View Switcher */}
      {currentView === 'menu' ? (
        <PublicMenuView
          restaurant={currentRestaurant}
          categories={categories.filter((c) => c.is_active)}
          products={products}
          activeTable={selectedTable}
          onProductViewed={handleProductViewed}
        />
      ) : (
        /* Admin Back-Office Panel */
        <AdminLayout
          currentTab={adminTab}
          onSelectTab={setAdminTab}
          currentUser={currentUser || usersList[0] || {
            id: 'usr_guest',
            restaurant_id: currentRestaurant.id,
            name: 'Administrateur',
            email: 'admin@umoja-restaurant.com',
            role: 'super_admin',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }}
          currentRestaurant={currentRestaurant}
          onPreviewMenu={() => setCurrentView('menu')}
          onLogout={() => {
            setCurrentUser(null);
            setCurrentView('menu');
          }}
        >
          {adminTab === 'dashboard' && dashboardStats && (
            <AdminDashboard
              stats={dashboardStats}
              restaurant={currentRestaurant}
              products={products}
              categories={categories}
              onNavigateToTab={setAdminTab}
              onOpenAddProduct={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              onToggleAvailability={handleToggleAvailability}
            />
          )}

          {(adminTab === 'products' || adminTab === 'dashboard' && !dashboardStats) && (
            <ProductManagement
              products={products}
              categories={categories}
              currency={currentRestaurant.currency}
              onAddProduct={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              onEditProduct={(product) => {
                setEditingProduct(product);
                setIsProductModalOpen(true);
              }}
              onDeleteProduct={handleDeleteProduct}
              onToggleAvailability={handleToggleAvailability}
              onQuickUpdatePrice={handleQuickUpdatePrice}
            />
          )}

          {adminTab === 'categories' && (
            <CategoryManagement
              categories={categories}
              products={products}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {adminTab === 'qr-codes' && (
            <QRCodeGenerator
              restaurant={currentRestaurant}
              tables={tables}
              onAddTable={handleAddTable}
              onDeleteTable={handleDeleteTable}
              onPreviewMenu={(tbl) => {
                setSelectedTable(tbl || null);
                setCurrentView('menu');
              }}
            />
          )}

          {adminTab === 'statistics' && dashboardStats && (
            <AdminDashboard
              stats={dashboardStats}
              restaurant={currentRestaurant}
              products={products}
              categories={categories}
              onNavigateToTab={setAdminTab}
              onOpenAddProduct={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              onToggleAvailability={handleToggleAvailability}
            />
          )}

          {adminTab === 'users' && (
            <UserManagement
              users={usersList}
              currentUser={currentUser || usersList[0]}
              onAddUser={handleAddUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {adminTab === 'settings' && (
            <RestaurantSettings
              restaurant={currentRestaurant}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </AdminLayout>
      )}

      {/* Global Modals & Dialogs */}
      <ProductFormModal
        isOpen={isProductModalOpen}
        product={editingProduct}
        categories={categories}
        currency={currentRestaurant.currency}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />

      <AdminLogin
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(user, rest) => {
          setCurrentUser(user);
          setCurrentRestaurant(rest);
          setCurrentView('admin');
          addToast({
            type: 'success',
            title: `Bienvenue, ${user.name}`,
            message: `Connecté en tant que ${user.role.replace('_', ' ')}`,
          });
        }}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
