import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

/* ═══════════════════════════════════════════════════
 *  تحويل صفوف Supabase → شكل التطبيق
 * ═══════════════════════════════════════════════════ */
const toAppFormat = {
  requirement: (r) => ({
    id: r.id,
    dateCreated: r.date_created,
    name: r.name,
    type: r.type,
    qty: r.qty,
    status: r.status,
  }),
  order: (o) => ({
    id: o.id,
    dateCreated: o.date_created,
    dateSent: o.date_sent,
    dateReceived: o.date_received,
    supplier: o.supplier,
    name: o.name,
    type: o.type,
    qty: o.qty,
    status: o.status,
    reqId: o.req_id,
  }),
  stock: (s) => ({
    id: s.id,
    name: s.name,
    type: s.type,
    current: s.current,
    min: s.min,
    lastUpdate: s.last_update,
  }),
  received: (r) => ({
    id: r.id,
    orderId: r.order_id,
    name: r.name,
    type: r.type,
    qty: r.qty,
    supplier: r.supplier,
    dateCreated: r.date_created,
    dateSent: r.date_sent,
    dateReceived: r.date_received,
  }),
};

const toDBFormat = {
  requirement: (r, userId) => ({
    id: r.id,
    date_created: r.dateCreated,
    name: r.name,
    type: r.type,
    qty: r.qty,
    status: r.status,
    user_id: userId,
  }),
  order: (o, userId) => ({
    id: o.id,
    date_created: o.dateCreated,
    date_sent: o.dateSent,
    date_received: o.dateReceived,
    supplier: o.supplier,
    name: o.name,
    type: o.type,
    qty: o.qty,
    status: o.status,
    req_id: o.reqId,
    user_id: userId,
  }),
  stock: (s, userId) => ({
    name: s.name,
    type: s.type,
    current: s.current,
    min: s.min,
    last_update: s.lastUpdate,
    user_id: userId,
  }),
  received: (r, userId) => ({
    order_id: r.orderId,
    name: r.name,
    type: r.type,
    qty: r.qty,
    supplier: r.supplier,
    date_created: r.dateCreated,
    date_sent: r.dateSent,
    date_received: r.dateReceived,
    user_id: userId,
  }),
};

/* ═══════════════════════════════════════════════════
 *  Hook الرئيسي
 * ═══════════════════════════════════════════════════ */
export function useSupabaseData(userId) {
  const [stock, setStock]               = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [orders, setOrders]             = useState([]);
  const [received, setReceived]         = useState([]);
  const [loading, setLoading]           = useState(true);

  /* ─── تحميل البيانات الأولي ─── */
  const loadAll = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    const [reqRes, ordRes, stockRes, recvRes] = await Promise.all([
      supabase.from('requirements').select('*').order('date_created', { ascending: false }),
      supabase.from('orders').select('*').order('date_created', { ascending: false }),
      supabase.from('stock').select('*').order('name'),
      supabase.from('received').select('*').order('date_received', { ascending: false }),
    ]);

    if (reqRes.data)   setRequirements(reqRes.data.map(toAppFormat.requirement));
    if (ordRes.data)   setOrders(ordRes.data.map(toAppFormat.order));
    if (stockRes.data) setStock(stockRes.data.map(toAppFormat.stock));
    if (recvRes.data)  setReceived(recvRes.data.map(toAppFormat.received));

    setLoading(false);
  }, [userId]);

  useEffect(() => { loadAll(); }, [loadAll]);

  /* ─── الاشتراك في التحديثات الحيّة ─── */
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requirements' }, () => loadAll())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' },       () => loadAll())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stock' },        () => loadAll())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'received' },     () => loadAll())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userId, loadAll]);

  /* ═══════════════════════════════════════════════
   *  دوال التعديل
   * ═══════════════════════════════════════════════ */

  /* ─── إضافة احتياج ─── */
  const addRequirement = async (data) => {
    const row = toDBFormat.requirement(data, userId);
    const { error } = await supabase.from('requirements').insert(row);
    if (error) { console.error(error); alert('❌ فشل الحفظ'); return; }
    await loadAll();
  };

  /* ─── تعديل احتياج ─── */
  const editRequirement = async (id, patch) => {
    const { error } = await supabase.from('requirements').update({
      name: patch.name,
      type: patch.type,
      qty: patch.qty,
    }).eq('id', id);
    if (error) { console.error(error); return; }
    await loadAll();
  };

  /* ─── تحويل احتياج إلى طلبية ─── */
  const convertToOrder = async (reqId, cmdId, orderData) => {
    // 1) تحديث حالة الاحتياج
    await supabase.from('requirements').update({ status: 'orange' }).eq('id', reqId);
    // 2) إضافة الطلبية
    await supabase.from('orders').insert(toDBFormat.order({ ...orderData, id: cmdId }, userId));
    await loadAll();
  };

  /* ─── تعديل طلبية ─── */
  const editOrder = async (id, patch) => {
    const { error } = await supabase.from('orders').update({
      supplier: patch.supplier,
      qty: patch.qty,
    }).eq('id', id);
    if (error) { console.error(error); return; }
    await loadAll();
  };

  /* ─── تقدّم حالة الطلبية ─── */
  const advanceOrder = async (order, now) => {
    if (order.status === 'orange') {
      await supabase.from('orders').update({
        status: 'blue',
        date_sent: now,
      }).eq('id', order.id);
      await loadAll();
      return;
    }

    if (order.status === 'blue') {
      // 1) تحديث الطلبية
      await supabase.from('orders').update({
        status: 'green',
        date_received: now,
      }).eq('id', order.id);

      // 2) تحديث المخزون
      const { data: existing } = await supabase
        .from('stock')
        .select('*')
        .eq('name', order.name)
        .eq('user_id', userId)
        .maybeSingle();

      if (existing) {
        await supabase.from('stock').update({
          current: existing.current + order.qty,
          last_update: now,
        }).eq('id', existing.id);
      } else {
        await supabase.from('stock').insert({
          name: order.name,
          type: order.type || 'جديد',
          current: order.qty,
          min: Math.round(order.qty * 0.3),
          last_update: now,
          user_id: userId,
        });
      }

      // 3) إضافة للمقتنيات
      await supabase.from('received').insert(toDBFormat.received({
        orderId: order.id,
        name: order.name,
        type: order.type || 'جديد',
        qty: order.qty,
        supplier: order.supplier,
        dateCreated: order.dateCreated,
        dateSent: order.dateSent,
        dateReceived: now,
      }, userId));

      await loadAll();
    }
  };

  /* ─── حذف كل البيانات ─── */
  const resetAll = async () => {
    await Promise.all([
      supabase.from('requirements').delete().eq('user_id', userId),
      supabase.from('orders').delete().eq('user_id', userId),
      supabase.from('stock').delete().eq('user_id', userId),
      supabase.from('received').delete().eq('user_id', userId),
    ]);
    await loadAll();
  };

  return {
    stock, requirements, orders, received,
    loading,
    loadAll,
    addRequirement,
    editRequirement,
    convertToOrder,
    editOrder,
    advanceOrder,
    resetAll,
  };
}