'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { GroceryItem } from '@/app/types';
import { ShoppingCart, Plus } from 'lucide-react';

export default function GroceriesPage() {
  const [loading, setLoading] = useState(true);
  const [groceries, setGroceries] = useState<GroceryItem[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const loadGroceries = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: member } = await supabase
          .from('family_members')
          .select('family_id')
          .eq('user_id', user.id)
          .single();

        if (member) {
          const { data } = await supabase
            .from('grocery_items')
            .select('*')
            .eq('family_id', member.family_id)
            .neq('status', 'purchased')
            .order('needed_by_date');

          if (data) setGroceries(data);
        }
      } finally {
        setLoading(false);
      }
    };

    loadGroceries();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading grocery list...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingCart className="h-8 w-8 text-green-600" />
          Grocery List
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Add Item
        </button>
      </div>

      {showForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Add Grocery Item</h2>
          <p className="text-gray-600">Coming soon: Add items with quantities, categories, and price tracking.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-bold text-gray-900 mb-4">Requested Items</h3>
          <div className="divide-y divide-gray-200">
            {groceries.length === 0 ? (
              <p className="text-gray-600 text-sm">No pending items</p>
            ) : (
              groceries.map(item => (
                <div key={item.id} className="py-3">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-600">{item.quantity} {item.unit}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-bold text-gray-900 mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Items:</span>
              <span className="font-bold text-lg">{groceries.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Estimated Total:</span>
              <span className="font-bold text-lg text-green-600">
                ${groceries.reduce((sum, item) => sum + (item.estimated_price || 0), 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
