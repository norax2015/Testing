'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { FamilyMember } from '@/app/types';
import { BarChart3 } from 'lucide-react';

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [stats, setStats] = useState<Record<string, any>>({});

  useEffect(() => {
    const loadReports = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: member } = await supabase
          .from('family_members')
          .select('family_id')
          .eq('user_id', user.id)
          .single();

        if (member) {
          // Load family members
          const { data: memberData } = await supabase
            .from('family_members')
            .select('*')
            .eq('family_id', member.family_id);

          if (memberData) setFamilyMembers(memberData);

          // Load task statistics
          const { data: tasks } = await supabase
            .from('tasks')
            .select('status')
            .eq('family_id', member.family_id);

          const { data: homework } = await supabase
            .from('homework_assignments')
            .select('status')
            .eq('family_id', member.family_id);

          if (tasks && homework) {
            const completedTasks = tasks.filter(t => t.status === 'completed').length;
            const completedHomework = homework.filter(h => h.status === 'completed').length;
            setStats({
              totalTasks: tasks.length,
              completedTasks,
              totalHomework: homework.length,
              completedHomework,
            });
          }
        }
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center gap-2 mb-8">
        <BarChart3 className="h-8 w-8 text-green-600" />
        <h1 className="text-3xl font-bold text-gray-900">Family Reports</h1>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm mb-1">Family Members</p>
          <p className="text-3xl font-bold text-indigo-600">{familyMembers.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm mb-1">Total Tasks</p>
          <p className="text-3xl font-bold text-blue-600">{stats.totalTasks || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm mb-1">Tasks Completed</p>
          <p className="text-3xl font-bold text-green-600">{stats.completedTasks || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm mb-1">Homework Due</p>
          <p className="text-3xl font-bold text-orange-600">{stats.totalHomework || 0}</p>
        </div>
      </div>

      {/* Member Statistics */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Member Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Member</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Role</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Join Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {familyMembers.map(member => (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900 font-medium">{member.name}</td>
                  <td className="py-3 px-4 text-gray-600 capitalize">{member.role}</td>
                  <td className="py-3 px-4 text-gray-600 text-right">
                    {new Date(member.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
