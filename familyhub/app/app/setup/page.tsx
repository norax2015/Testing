'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/app/lib/supabase';
import { Family, FamilyMember } from '@/app/types';
import { Plus, Trash2 } from 'lucide-react';

export default function SetupPage() {
  const router = useRouter();
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [newMember, setNewMember] = useState({ name: '', role: 'child' as 'child' | 'parent' });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSetupData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      setCurrentUser(user);

      // Get family
      const { data: familyData } = await supabase
        .from('families')
        .select('*')
        .eq('created_by', user.id)
        .single();

      if (familyData) {
        setFamily(familyData);

        // Get family members
        const { data: membersData } = await supabase
          .from('family_members')
          .select('*')
          .eq('family_id', familyData.id);

        if (membersData) {
          setMembers(membersData);
        }
      }

      setLoading(false);
    };

    loadSetupData();
  }, [router]);

  const addMember = async () => {
    if (!family || !newMember.name.trim()) return;

    try {
      const { data, error } = await supabase
        .from('family_members')
        .insert({
          family_id: family.id,
          name: newMember.name,
          role: newMember.role,
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setMembers([...members, data]);
        setNewMember({ name: '', role: 'child' });
      }
    } catch (error) {
      console.error('Error adding member:', error);
    }
  };

  const removeMember = async (id: string) => {
    try {
      await supabase.from('family_members').delete().eq('id', id);
      setMembers(members.filter(m => m.id !== id));
    } catch (error) {
      console.error('Error removing member:', error);
    }
  };

  const initializeSchedule = async () => {
    if (!family) return;

    try {
      const creatorMember = members.find(m => m.role === 'parent');
      if (!creatorMember) return;

      const events = [
        {
          family_id: family.id,
          title: 'Nafeesah School Start Date',
          description: 'Half-day school schedule',
          start_date: '2026-08-10',
          start_time: '08:30',
          end_date: '2026-08-10',
          end_time: '12:00',
          all_day: false,
          category: 'school',
          status: 'tentative',
          created_by: creatorMember.id,
          notes: 'Time is an estimate - parent can adjust',
        },
        {
          family_id: family.id,
          title: 'Nadeerah & Naeemah School Start Date',
          description: 'Full day school schedule',
          start_date: '2026-08-12',
          start_time: '07:45',
          end_date: '2026-08-12',
          end_time: '15:30',
          all_day: false,
          category: 'school',
          status: 'tentative',
          created_by: creatorMember.id,
          recurrence: 'RRULE:FREQ=DAILY;BYDAY=MO,TU,WE,TH,FR',
        },
      ];

      await supabase.from('events').insert(events);

      alert('Initial schedule has been added!');
      router.push('/app/dashboard');
    } catch (error) {
      console.error('Error initializing schedule:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!family) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white rounded-lg shadow p-8 max-w-md w-full text-center">
          <p className="text-gray-600 mb-4">Family data not found</p>
          <button
            onClick={() => router.push('/app/dashboard')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to FamilyHub Setup</h1>
        <p className="text-gray-600">Let's set up your family and get started!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Family Info */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Family</h2>
          <p className="text-2xl font-bold text-indigo-600 mb-2">{family.name}</p>
          <p className="text-sm text-gray-600">
            Members: <span className="font-bold">{members.length}</span>
          </p>
        </div>

        {/* Add Members */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Add Family Members</h2>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Member Name
              </label>
              <input
                type="text"
                value={newMember.name}
                onChange={e => setNewMember({ ...newMember, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                value={newMember.role}
                onChange={e => setNewMember({ ...newMember, role: e.target.value as 'child' | 'parent' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="child">Child</option>
                <option value="parent">Parent/Admin</option>
              </select>
            </div>

            <button
              onClick={addMember}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
            >
              <Plus className="h-5 w-5" />
              Add Member
            </button>
          </div>

          {/* Members List */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Current Members</h3>
            <div className="space-y-2">
              {members.map(member => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{member.name}</p>
                    <p className="text-xs text-gray-600 capitalize">{member.role}</p>
                  </div>
                  {member.user_id !== currentUser?.id && (
                    <button
                      onClick={() => removeMember(member.id)}
                      className="p-2 hover:bg-red-100 rounded-lg transition"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Initial Schedule Section */}
      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-2">Initial Schedule</h2>
        <p className="text-gray-600 mb-4">
          Set up your family's initial calendar events for August 2026, including school schedules and Quran classes.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-1">Nafeesah School</h3>
            <p className="text-sm text-blue-700">August 10, 2026 • 8:30 AM - 12:00 PM (Half-day)</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-1">Nadeerah & Naeemah School</h3>
            <p className="text-sm text-blue-700">August 12, 2026 • 7:45 AM - 3:30 PM (Recurring M-F)</p>
          </div>
        </div>

        <button
          onClick={initializeSchedule}
          className="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition"
        >
          Initialize Schedule
        </button>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex gap-4">
        <button
          onClick={() => router.push('/app/dashboard')}
          className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium rounded-lg transition"
        >
          Skip & Go to Dashboard
        </button>
        <button
          onClick={initializeSchedule}
          className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition"
        >
          Complete Setup
        </button>
      </div>
    </div>
  );
}
