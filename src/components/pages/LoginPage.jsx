import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Icon } from '../ui/Icon';

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data?.user && !data.session) {
          setInfo('✅ تم إنشاء الحساب! تحقق من بريدك لتأكيد الحساب.');
        } else if (data?.session) {
          onLogin(data.user);
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        if (data?.user) onLogin(data.user);
      }
    } catch (err) {
      setError(err.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4">
      <div className="w-full max-w-md">
        {/* الشعار */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-600
                          grid place-items-center mx-auto shadow-2xl">
            <Icon.Refresh width="40" height="40" className="text-emerald-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800 mt-4">التموين</h1>
          <p className="text-slate-500 text-sm mt-1">إدارة المخزون والتموين</p>
        </div>

        {/* البطاقة */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">
            {mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full h-12 rounded-xl border-2 border-slate-200 bg-slate-50 px-4
                           focus:border-blue-500 focus:bg-white outline-none transition"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                كلمة المرور
              </label>
              <input
                type="password"
                required
                minLength="6"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 أحرف على الأقل"
                className="w-full h-12 rounded-xl border-2 border-slate-200 bg-slate-50 px-4
                           focus:border-blue-500 focus:bg-white outline-none transition"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
                ⚠️ {error}
              </div>
            )}

            {info && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-3 text-sm">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-slate-800 hover:bg-slate-900
                         disabled:bg-slate-400 text-white font-bold
                         transition inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>⏳ جاري المعالجة...</>
              ) : (
                <>
                  <Icon.Check width="18" height="18" />
                  {mode === 'login' ? 'دخول' : 'إنشاء الحساب'}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            {mode === 'login' ? (
              <>
                <span className="text-slate-500">ليس لديك حساب؟</span>
                {' '}
                <button
                  onClick={() => { setMode('signup'); setError(''); setInfo(''); }}
                  className="text-blue-600 font-bold hover:underline"
                >
                  أنشئ حساباً
                </button>
              </>
            ) : (
              <>
                <span className="text-slate-500">لديك حساب؟</span>
                {' '}
                <button
                  onClick={() => { setMode('login'); setError(''); setInfo(''); }}
                  className="text-blue-600 font-bold hover:underline"
                >
                  سجّل الدخول
                </button>
              </>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          بياناتك مشفّرة ومحفوظة بأمان على Supabase
        </p>
      </div>
    </div>
  );
}