import { Icon } from '../ui/Icon';

export default function SettingsPage({ types, onReset, user, onLogout }) {
  return (
    <div className="space-y-5">

      {/* ═══ المستخدم ═══ */}
      <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2.5">
          <Icon.Check width="22" height="22" className="text-emerald-600" />
          حسابك
        </h3>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-600
                          grid place-items-center text-white font-bold text-xl">
            {user?.email?.[0]?.toUpperCase() || '؟'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-slate-800 truncate">{user?.email}</div>
            <div className="text-xs text-slate-500 mt-1">
              🟢 متصل بـ Supabase — البيانات مُزامَنة سحابياً
            </div>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2.5 rounded-lg bg-red-50 hover:bg-red-100
                       text-red-700 font-bold text-sm transition
                       inline-flex items-center gap-2"
          >
            <Icon.X width="16" height="16" /> تسجيل الخروج
          </button>
        </div>
      </div>

      {/* ═══ عن التطبيق ═══ */}
      <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2.5">
          <Icon.Settings width="22" height="22" />
          عن التطبيق
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="text-xs text-slate-500">الاسم</div>
            <div className="font-bold text-slate-800 mt-1">تطبيق التموين</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="text-xs text-slate-500">الإصدار</div>
            <div className="font-bold text-slate-800 mt-1">2.0.0</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="text-xs text-slate-500">التخزين</div>
            <div className="font-bold text-emerald-600 mt-1 flex items-center gap-1.5">
              <Icon.Check width="14" height="14" /> سحابي
            </div>
          </div>
        </div>
      </div>

      {/* ═══ أنواع المواد ═══ */}
      <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2.5">
          <Icon.Package width="22" height="22" />
          أنواع المواد ({types.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {types.map((t, i) => (
            <span key={i}
                  className="bg-blue-50 text-blue-700 border border-blue-200
                             px-4 py-2 rounded-xl font-semibold text-sm">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* ═══ منطقة خطر ═══ */}
      <div className="bg-white rounded-2xl shadow-sm p-5 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2.5">
          <Icon.Alert width="22" height="22" className="text-red-600" />
          منطقة خطر
        </h3>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="font-bold text-red-800 mb-2">حذف كل البيانات</div>
          <p className="text-sm text-red-700 mb-3">
            سيتم حذف كل بياناتك من السحابة (احتياجات، طلبيات، مخزون، مقتنيات).
          </p>
          <button
            onClick={onReset}
            className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700
                       text-white font-bold text-sm transition
                       inline-flex items-center gap-2"
          >
            <Icon.X width="16" height="16" /> حذف كل البيانات
          </button>
        </div>
      </div>
    </div>
  );
}