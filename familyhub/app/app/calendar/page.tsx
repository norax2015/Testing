'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { Event, FamilyMember } from '@/app/types';
import { Calendar, Plus, Filter } from 'lucide-react';

export default function CalendarPage() {
  const [loading, setLoading] = useState(true);
  const [familyId, setFamilyId] = useState<string>('');
  const [events, setEvents] = useState<Event[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'school',
    start_date: '',
    start_time: '',
    end_date: '',
    end_time: '',
    all_day: false,
    description: '',
  });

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
          setFamilyId(member.family_id);

          // Load events
          const { data: eventData } = await supabase
            .from('events')
            .select('*')
            .eq('family_id', member.family_id)
            .order('start_date');

          if (eventData) setEvents(eventData);

          // Load family members
          const { data: memberData } = await supabase
            .from('family_members')
            .select('*')
            .eq('family_id', member.family_id);

          if (memberData) setFamilyMembers(memberData);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!familyId) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: currentMember } = await supabase
        .from('family_members')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!currentMember) return;

      const { data, error } = await supabase
        .from('events')
        .insert({
          family_id: familyId,
          title: formData.title,
          description: formData.description,
          start_date: formData.start_date,
          start_time: formData.all_day ? null : formData.start_time,
          end_date: formData.end_date,
          end_time: formData.all_day ? null : formData.end_time,
          all_day: formData.all_day,
          category: formData.category,
          status: 'confirmed',
          created_by: currentMember.id,
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setEvents([...events, data]);
        setFormData({
          title: '',
          category: 'school',
          start_date: '',
          start_time: '',
          end_date: '',
          end_time: '',
          all_day: false,
          description: '',
        });
        setShowAddForm(false);
      }
    } catch (error) {
      console.error('Error adding event:', error);
    }
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(e => e.start_date === dateStr);
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading calendar...</p>
        </div>
      </div>
    );
  }

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i + 1));

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="h-8 w-8 text-indigo-600" />
            Family Calendar
          </h1>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Add Event
        </button>
      </div>

      {/* Add Event Form */}
      {showAddForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">New Event</h2>
          <form onSubmit={handleAddEvent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Event title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="school">School</option>
                <option value="quran_class">Quran Class</option>
                <option value="appointment">Appointment</option>
                <option value="family">Family</option>
                <option value="household">Household</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={formData.start_date}
                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                required
                value={formData.end_date}
                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {!formData.all_day && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={e => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={e => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </>
            )}

            <div className="col-span-1 md:col-span-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.all_day}
                  onChange={e => setFormData({ ...formData, all_day: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">All day event</span>
              </label>
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Event description"
                rows={3}
              />
            </div>

            <div className="col-span-1 md:col-span-2 flex gap-4">
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition font-medium"
              >
                Add Event
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Header with Month/Year */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="px-4 py-2 hover:bg-gray-100 rounded-lg transition"
              >
                ← Previous
              </button>
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="px-4 py-2 hover:bg-gray-100 rounded-lg transition"
              >
                Today
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="px-4 py-2 hover:bg-gray-100 rounded-lg transition"
              >
                Next →
              </button>
            </div>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-gray-200">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-4 bg-gray-50 border-r border-gray-200 text-center font-medium text-gray-700">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 auto-rows-max">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="p-4 border-r border-b border-gray-200 bg-gray-50 min-h-24"></div>
          ))}

          {days.map(day => {
            const dayEvents = getEventsForDate(day);
            const isToday = new Date().toDateString() === day.toDateString();

            return (
              <div
                key={day.toISOString()}
                className={`p-4 border-r border-b border-gray-200 min-h-24 ${
                  isToday ? 'bg-indigo-50' : ''
                }`}
              >
                <p className={`font-medium mb-2 ${isToday ? 'text-indigo-600' : 'text-gray-900'}`}>
                  {day.getDate()}
                </p>
                <div className="space-y-1">
                  {dayEvents.slice(0, 2).map(event => (
                    <div
                      key={event.id}
                      className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded truncate"
                    >
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <p className="text-xs text-gray-600">+{dayEvents.length - 2} more</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Events List */}
      <div className="mt-8 bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Upcoming Events</h2>
        </div>

        <div className="divide-y divide-gray-200">
          {events.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              <p>No events scheduled</p>
            </div>
          ) : (
            events.slice(0, 10).map(event => (
              <div key={event.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{event.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(event.start_date).toLocaleDateString()} {event.start_time && `at ${event.start_time}`}
                    </p>
                    {event.description && (
                      <p className="text-sm text-gray-600 mt-2">{event.description}</p>
                    )}
                  </div>
                  <span className="px-3 py-1 text-xs rounded-full bg-indigo-100 text-indigo-700 capitalize">
                    {event.category}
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
