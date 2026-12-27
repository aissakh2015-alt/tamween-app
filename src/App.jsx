import { useState, useEffect } from 'react';
import Sidebar from './components/layout/Sidebar';
import TopHeader from './components/layout/TopHeader';
import HomePage from './components/pages/HomePage';
import RequirementsPage from './components/pages/RequirementsPage';
import OrdersPage from './components/pages/OrdersPage';
import ReceivedPage from './components/pages/ReceivedPage';
import StockPage from './components/pages/StockPage';
import SettingsPage from './components/pages/SettingsPage';
import ReportsPage from './components/pages/ReportsPage';
import LoginPage from './components/pages/LoginPage';
import { supabase } from './lib/supabase';
import { useSupabaseData } from './hooks/useSupabaseData';
import { TYPES } from './data/mockData';

function getToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const mn = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${mn}`;
}

export default function App() {
  const [page, setPage]           = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser]           = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('');

  // ═══ المصادقة ═══
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ═══ البيانات ═══
  const {
    stock, requirements, orders, received, loading,
    addRequirement, editRequirement, convertToOrder,
    editOrder, advanceOrder, resetAll,
  } = useSupabaseData(user?.id);

  // ═══ إشعار الحفظ ═══
  useEffect(() => {
    if (!loading && user) {
      setSaveStatus('☁️ متزامن');
      const t = setTimeout(() => setSaveStatus(''), 1500);
      return () => clearTimeout(t);
    }
  }, [stock, requirements, orders, received]);

  // ═══ تسجيل الخروج ═══
  const handleLogout = async () => {
    if (!window.confirm('هل تريد تسجيل الخروج؟')) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  // ═══ إعادة التعيين ═══
  const handleReset = async () => {
    if (!window.confirm('⚠️ سيتم حذف كل بياناتك من السحابة. متأكد؟')) return;
    await resetAll();
    alert('✅ تم حذف كل البيانات');
  };

  // ═══ شاشة التحميل ═══
  if (authLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-800
                          rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600 font-bold">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  // ═══ صفحة تسجيل الدخول ═══
  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  // ═══ التطبيق الرئيسي ═══
  const handleAddRequirement = async ({ name, type, qty }) => {
    const id = 'REQ-' + Date.now().toString(36).toUpperCase();
    await addRequirement({ id, dateCreated: getToday(), name, type, qty, status: 'red' });
  };

  const handleEditRequirement = (id, patch) => editRequirement(id, patch);

  const handleConvertToOrder = async (reqId) => {
    const req = requirements.find(r => r.id === reqId);
    if (!req) return;
    const cmdId = 'CMD-' + Date.now().toString(36).toUpperCase();
    await convertToOrder(reqId, cmdId, {
      dateCreated: getToday(),
      dateSent: null,
      dateReceived: null,
      supplier: 'مورد جديد',
      name: req.name,
      type: req.type,
      qty: req.qty,
      status: 'orange',
      reqId: req.id,
    });
  };

  const handleEditOrder = (id, patch) => editOrder(id, patch);

  const handleAdvanceOrder = async (orderId) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    await advanceOrder(order, getToday());
  };

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage requirements={requirements} orders={orders} stock={stock} onNavigate={setPage} />;
      case 'requirements':
        return <RequirementsPage requirements={requirements} types={TYPES}
                                  onAdd={handleAddRequirement}
                                  onEdit={handleEditRequirement}
                                  onConvert={handleConvertToOrder} />;
      case 'orders':
        return <OrdersPage orders={orders} onAdvance={handleAdvanceOrder} onEdit={handleEditOrder} />;
      case 'received':
        return <ReceivedPage received={received} />;
      case 'stock':
        return <StockPage stock={stock} />;
      case 'reports':
        return <ReportsPage stock={stock} requirements={requirements}
                            orders={orders} received={received} />;
      case 'settings':
        return <SettingsPage types={TYPES} onReset={handleReset} user={user} onLogout={handleLogout} />;
      default:
        return null;
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex bg-slate-100 font-sans">
      <Sidebar
        activePage={page}
        onNavigate={setPage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 pb-20 lg:pb-8">
        <TopHeader page={page} onOpenMobile={() => setMobileOpen(true)} />
        {loading ? (
          <div className="text-center py-20 text-slate-400">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-600
                            rounded-full animate-spin mx-auto mb-4"></div>
            جاري مزامنة البيانات من السحابة...
          </div>
        ) : renderPage()}

        <footer className="text-center text-sm text-slate-400 py-6 mt-8">
          © 2026 - تطبيق التموين
        </footer>
      </main>

      {saveStatus && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white
                        px-5 py-3 rounded-xl shadow-2xl text-sm font-bold">
          {saveStatus}
        </div>
      )}
    </div>
  );
}