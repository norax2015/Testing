'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { HomeworkAssignment } from '@/app/types';
import { BookOpen, Plus } from 'lucide-react';

export default function HomeworkPage() {
  const [loading, setLoading] = useState(true);
  const [homework, setHomework] = useState<HomeworkAssignment[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const loadHomework = async () => {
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
            .from('homework_assignments')
            .select('*')
            .eq('family_id', member.family_id)
            .order('due_date');

          if (data) setHomework(data);
        }
      } finally {
        setLoading(false);
      }
    };

    loadHomework();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading homework...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-blue-600" />
          Homework Tracker
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Add Assignment
        </button>
      </div>

      {showForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">New Homework Assignment</h2>
          <p className="text-gray-600">Coming soon: Add homework assignments with due dates, subjects, and attachment support.</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="divide-y divide-gray-200">
          {homework.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              <p>No homework assignments yet</p>
            </div>
          ) : (
            homework.map(hw => (
              <div key={hw.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{hw.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{hw.subject}</p>
                    <p className="text-sm text-gray-600 mt-1">Due: {new Date(hw.due_date).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-3 py-1 text-xs rounded-full capitalize ${
                    hw.status === 'completed'
                      ? 'bg-green-100 text-green-700'
                      : hw.status === 'overdue'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {hw.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
