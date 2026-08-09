'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import * as adminApi from '@/lib/admin-api';
import type { Category } from '@/types/admin';

type FilterKey = 'all' | 'tour' | 'trail';

function slugify(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'tour' | 'trail'>('tour');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const refresh = () => {
    adminApi.listCategoriesAdmin().then((rows) => {
      setCategories(rows);
      setLoading(false);
    });
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = categories.filter((c) => filter === 'all' || c.type === filter);

  const handleCreate = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSaving(true);
    setError(null);
    try {
      await adminApi.createCategory({ name: trimmed, slug: slugify(trimmed), type: newType });
      setNewName('');
      setShowNew(false);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create category.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (c: Category) => {
    try {
      if (c.is_active) {
        await adminApi.deactivateCategory(c.id);
      } else {
        await adminApi.updateCategory(c.id, { is_active: true });
      }
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update category.');
    }
  };

  return (
    <AdminLayout>
      <div className="px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-[#3d3229]" style={{ fontFamily: 'var(--font-poppins)' }}>
              Categories &amp; Taxonomy
            </h1>
            <p className="text-[14px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
              Filter chips used across the customer app
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
            style={{ background: '#1b7a3d' }}
          >
            {showNew ? 'Cancel' : '+ New Category'}
          </button>
        </div>

        {showNew && (
          <div className="bg-white rounded-2xl border border-[#ede8dc] p-5 mb-6 flex items-end gap-3 flex-wrap">
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Wildlife"
                className="w-full bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors"
                style={{ fontFamily: 'var(--font-inter)' }}
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#8a8a85] mb-1.5" style={{ fontFamily: 'var(--font-inter)' }}>
                Applies to
              </label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'tour' | 'trail')}
                className="bg-[#f5f1e8] border border-[#ede8dc] rounded-xl px-4 py-2.5 text-[14px] text-[#3d3229] outline-none focus:border-[#1b7a3d] transition-colors capitalize"
                style={{ fontFamily: 'var(--font-inter)' }}
              >
                <option value="tour">Tour</option>
                <option value="trail">Trail</option>
              </select>
            </div>
            <button
              type="button"
              disabled={!newName.trim() || saving}
              onClick={handleCreate}
              className="px-5 py-2.5 rounded-full text-[13px] font-bold text-white cursor-pointer disabled:opacity-50"
              style={{ background: '#1b7a3d' }}
            >
              {saving ? 'Creating…' : 'Create'}
            </button>
          </div>
        )}

        {error && (
          <p className="text-[13px] mb-4" style={{ color: '#b3432f', fontFamily: 'var(--font-inter)' }}>
            {error}
          </p>
        )}

        {/* Filter tabs */}
        <div className="flex gap-2 mb-5">
          {(['all', 'tour', 'trail'] as FilterKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className="px-4 py-2 rounded-full text-[13px] font-bold capitalize transition-colors cursor-pointer"
              style={
                filter === key
                  ? { background: '#1b7a3d', color: '#fff' }
                  : { background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }
              }
            >
              {key}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-[#ede8dc] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#ede8dc]">
                {['Name', 'Applies To', 'Status', ''].map((h, i) => (
                  <th key={`${h}-${i}`} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-[13.5px] text-[#8a8a85]" style={{ fontFamily: 'var(--font-inter)' }}>
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && filtered.map((c) => (
                <tr key={c.id} className="border-b border-[#f5f1e8] last:border-0 hover:bg-[#faf7f2] transition-colors">
                  <td className="px-4 py-3 text-[13.5px] font-semibold text-[#3d3229]" style={{ fontFamily: 'var(--font-inter)' }}>
                    {c.name}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: '#f5f1e8', color: '#5d5d5a' }}>
                      {c.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-[11.5px] font-bold px-2.5 py-1 rounded-full"
                      style={c.is_active ? { background: '#e8f2ec', color: '#146030' } : { background: '#f5f1e8', color: '#8a8a85' }}
                    >
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(c)}
                      className="text-[12.5px] font-bold px-4 py-1.5 rounded-full cursor-pointer"
                      style={{ background: '#fff', color: '#3d3229', border: '1px solid #ede8dc' }}
                    >
                      {c.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
