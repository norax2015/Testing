'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { Task, Event, HomeworkAssignment, GroceryItem, Bill, FamilyMember } from '@/app/types';
import { Calendar, CheckSquare, BookOpen, ShoppingCart, TrendingUp, Clock } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [familyId, setFamilyId] = useState<string>('');
  const [todaysTasks, setTodaysTasks] = useState<Task[]>([]);
  const [todaysEvents, setTodaysEvents] = useState<Event[]>([]);
  const [dueHomework, setDueHomework] = useState<HomeworkAssignment[]>([]);
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [points, setPoints] = useState(0);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        setCurrentUser(user);

        // Get family
        const { data: member } = await supabase
          .from('family_members')
          .select('family_id')
          .eq('user_id', user.id)
          .single();

        if (member) {
          setFamilyId(member.family_id);

          const today = new Date().toISOString().split('T')[0];

          // Get today's tasks
          const { data: tasks } = await supabase
            .from('tasks')
            .select('*')
            .eq('family_id', member.family_id)
            .eq('due_date', today)
            .order('due_time');

          if (tasks) setTodaysTasks(tasks);

          // Get today's events
          const { data: events } = await supabase
            .from('events')
            .select('*')
            .eq('family_id', member.family_id)
            .eq('start_date', today)
            .order('start_time');

          if (events) setTodaysEvents(events);

          // Get due homework
          const { data: homework } = await supabase
            .from('homework_assignments')
            .select('*')
            .eq('family_id', member.family_id)
            .lte('due_date', today)
            .neq('status', 'completed')
            .order('due_date');

          if (homework) setDueHomework(homework.slice(0, 5));

          // Get pending groceries
          const { data: groceries } = await supabase
            .from('grocery_items')
            .select('*')
            .eq('family_id', member.family_id)
            .neq('status', 'purchased')
            .order('needed_by_date');

          if (groceries) setGroceryItems(groceries.slice(0, 5));

          // Get unpaid bills
          const { data: billsList } = await supabase
            .from('bills')
            .select('*')
            .eq('family_id', member.family_id)
            .neq('status', 'paid')
            .order('due_date');

          if (billsList) setBills(billsList.slice(0, 5));

          // Get user's points
          const { data: transactions } = await supabase
            .from('point_transactions')
            .select('amount, transaction_type')
            .eq('family_id', member.family_id)
            .eq('family_member_id', member.id);

          if (transactions) {
            const totalPoints = transactions.reduce((sum, t) => {
              return t.transaction_type === 'earned' ? sum + t.amount : sum - t.amount;
            }, 0);
            setPoints(Math.max(0, totalPoints));
          }
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to FamilyHub</h1>
        <p className="text-gray-600">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Today's Tasks</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{todaysTasks.length}</p>
            </div>
            <CheckSquare className="h-8 w-8 text-indigo-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Due Homework</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{dueHomework.length}</p>
            </div>
            <BookOpen className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Pending Groceries</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{groceryItems.length}</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Your Points</p>
              <p className="text-3xl font-bold text-indigo-600 mt-1">{points}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-gray-900">Today's Schedule</h2>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {todaysEvents.length === 0 ? (
              <div className="p-6 text-center text-gray-600">
                <p>No events scheduled for today</p>
              </div>
            ) : (
              todaysEvents.map(event => (
                <div key={event.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{event.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {event.start_time && `${event.start_time} - ${event.end_time}`}
                      </p>
                      <span className="inline-block mt-2 px-2 py-1 text-xs rounded-full bg-indigo-100 text-indigo-700">
                        {event.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <Link
              href="/app/calendar"
              className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
            >
              View full calendar →
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Link
              href="/app/tasks"
              className="block w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium text-center transition"
            >
              Add Task
            </Link>
            <Link
              href="/app/homework"
              className="block w-full px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium text-center transition"
            >
              Add Homework
            </Link>
            <Link
              href="/app/groceries"
              className="block w-full px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium text-center transition"
            >
              Add Grocery Item
            </Link>
            <Link
              href="/app/calendar"
              className="block w-full px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium text-center transition"
            >
              New Event
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Due Homework */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-gray-900">Due Homework</h2>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {dueHomework.length === 0 ? (
              <div className="p-6 text-center text-gray-600">
                <p>No pending homework</p>
              </div>
            ) : (
              dueHomework.map(hw => (
                <div key={hw.id} className="p-4 hover:bg-gray-50 transition">
                  <h3 className="font-medium text-gray-900">{hw.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{hw.subject}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-600">
                      Due: {new Date(hw.due_date).toLocaleDateString()}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      hw.status === 'overdue'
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

          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <Link
              href="/app/homework"
              className="text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              View all →
            </Link>
          </div>
        </div>

        {/* Pending Groceries */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-bold text-gray-900">Grocery List</h2>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {groceryItems.length === 0 ? (
              <div className="p-6 text-center text-gray-600">
                <p>No pending groceries</p>
              </div>
            ) : (
              groceryItems.map(item => (
                <div key={item.id} className="p-4 hover:bg-gray-50 transition">
                  <h3 className="font-medium text-gray-900">{item.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {item.quantity} {item.unit}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-600">
                      {item.category}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      item.priority === 'high'
                        ? 'bg-red-100 text-red-700'
                        : item.priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <Link
              href="/app/groceries"
              className="text-green-600 hover:text-green-700 font-medium text-sm"
            >
              View all →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
