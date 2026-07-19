'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { Bill } from '@/app/types';
import { FileText, Plus } from 'lucide-react';

export default function BillsPage() {
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<Bill[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const loadBills = async () => {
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
            .from('bills')
            .select('*')
            .eq('family_id', member.family_id)
            .neq('status', 'paid')
            .order('due_date');

          if (data) setBills(data);
        }
      } finally {
        setLoading(false);
      }
    };

    loadBills();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bills...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <FileText className="h-8 w-8 text-purple-600" />
          Bills & Payments
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Add Bill
        </button>
      </div>

      {showForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">New Bill Request</h2>
          <p className="text-gray-600">Coming soon: Create bill requests and track payment status.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm mb-1">Pending Bills</p>
          <p className="text-3xl font-bold text-gray-900">{bills.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm mb-1">Total Due</p>
          <p className="text-3xl font-bold text-red-600">
            ${bills.reduce((sum, bill) => sum + bill.amount, 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm mb-1">Overdue</p>
          <p className="text-3xl font-bold text-orange-600">
            {bills.filter(b => b.status === 'overdue').length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="divide-y divide-gray-200">
          {bills.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              <p>No pending bills</p>
            </div>
          ) : (
            bills.map(bill => (
              <div key={bill.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{bill.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{bill.category}</p>
                    <p className="text-sm text-gray-600">Due: {new Date(bill.due_date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-gray-900">${bill.amount.toFixed(2)}</p>
                    <span className={`inline-block mt-2 px-3 py-1 text-xs rounded-full capitalize ${
                      bill.status === 'paid'
                        ? 'bg-green-100 text-green-700'
                        : bill.status === 'overdue'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {bill.status}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
