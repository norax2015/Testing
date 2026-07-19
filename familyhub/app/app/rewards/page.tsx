'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { Reward, FamilyMember } from '@/app/types';
import { Gift, Plus } from 'lucide-react';

export default function RewardsPage() {
  const [loading, setLoading] = useState(true);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [memberPoints, setMemberPoints] = useState<Record<string, number>>({});
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: member } = await supabase
          .from('family_members')
          .select('family_id')
          .eq('user_id', user.id)
          .single();

        if (member) {
          // Load rewards
          const { data: rewardData } = await supabase
            .from('rewards')
            .select('*')
            .eq('family_id', member.family_id)
            .eq('available', true);

          if (rewardData) setRewards(rewardData);

          // Load family members
          const { data: memberData } = await supabase
            .from('family_members')
            .select('*')
            .eq('family_id', member.family_id);

          if (memberData) setFamilyMembers(memberData);

          // Load points for each member
          if (memberData) {
            const points: Record<string, number> = {};
            for (const m of memberData) {
              const { data: transactions } = await supabase
                .from('point_transactions')
                .select('amount, transaction_type')
                .eq('family_id', member.family_id)
                .eq('family_member_id', m.id);

              if (transactions) {
                const total = transactions.reduce((sum, t) => {
                  return t.transaction_type === 'earned' ? sum + t.amount : sum - t.amount;
                }, 0);
                points[m.id] = Math.max(0, total);
              }
            }
            setMemberPoints(points);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading rewards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Gift className="h-8 w-8 text-yellow-600" />
          Rewards
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Add Reward
        </button>
      </div>

      {showForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Create New Reward</h2>
          <p className="text-gray-600">Coming soon: Set up reward options with point values and redemption tracking.</p>
        </div>
      )}

      {/* Member Points */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {familyMembers.map(member => (
          <div key={member.id} className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">{member.name}</p>
            <p className="text-3xl font-bold text-indigo-600 mt-2">{memberPoints[member.id] || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Points</p>
          </div>
        ))}
      </div>

      {/* Available Rewards */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Available Rewards</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rewards.length === 0 ? (
            <div className="col-span-full bg-white rounded-lg shadow p-6 text-center text-gray-600">
              <p>No rewards available yet. Parents can create rewards to motivate the family!</p>
            </div>
          ) : (
            rewards.map(reward => (
              <div key={reward.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition">
                {reward.image_url && (
                  <img
                    src={reward.image_url}
                    alt={reward.name}
                    className="w-full h-40 object-cover"
                  />
                )}
                <div className="p-4">
                  <h3 className="font-bold text-gray-900">{reward.name}</h3>
                  {reward.description && (
                    <p className="text-sm text-gray-600 mt-2">{reward.description}</p>
                  )}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                    <span className="font-bold text-lg text-yellow-600">{reward.point_cost} pts</span>
                    <button className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded-lg transition">
                      Redeem
                    </button>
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
