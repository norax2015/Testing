'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { Task, FamilyMember } from '@/app/types';
import { CheckSquare, Plus, Trash2, Edit2, Filter } from 'lucide-react';

export default function TasksPage() {
  const [loading, setLoading] = useState(true);
  const [familyId, setFamilyId] = useState<string>('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [currentMember, setCurrentMember] = useState<FamilyMember | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: '',
    status: 'not_started',
    requires_approval: false,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: member } = await supabase
          .from('family_members')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (member) {
          setCurrentMember(member);
          setFamilyId(member.family_id);

          // Load tasks
          const { data: taskData } = await supabase
            .from('tasks')
            .select('*')
            .eq('family_id', member.family_id)
            .order('due_date');

          if (taskData) setTasks(taskData);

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

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!familyId || !currentMember) return;

    try {
      if (editingId) {
        // Update task
        const { data, error } = await supabase
          .from('tasks')
          .update({
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            due_date: formData.due_date,
            status: formData.status,
            requires_approval: formData.requires_approval,
          })
          .eq('id', editingId)
          .select()
          .single();

        if (error) throw error;

        if (data) {
          setTasks(tasks.map(t => t.id === editingId ? data : t));
          setEditingId(null);
        }
      } else {
        // Create new task
        const { data, error } = await supabase
          .from('tasks')
          .insert({
            family_id: familyId,
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            due_date: formData.due_date,
            status: formData.status,
            requires_approval: formData.requires_approval,
            created_by: currentMember.id,
          })
          .select()
          .single();

        if (error) throw error;

        if (data) {
          setTasks([...tasks, data]);
        }
      }

      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        due_date: '',
        status: 'not_started',
        requires_approval: false,
      });
      setShowAddForm(false);
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await supabase.from('tasks').delete().eq('id', id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleCompleteTask = async (task: Task) => {
    try {
      const newStatus = task.status === 'completed' ? 'not_started' : 'completed';
      const { data, error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', task.id)
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setTasks(tasks.map(t => t.id === task.id ? data : t));
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleEditTask = (task: Task) => {
    setFormData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      due_date: task.due_date,
      status: task.status,
      requires_approval: task.requires_approval,
    });
    setEditingId(task.id);
    setShowAddForm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  const filteredTasks = tasks.filter(task => {
    if (statusFilter === 'all') return true;
    return task.status === statusFilter;
  });

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <CheckSquare className="h-8 w-8 text-indigo-600" />
            To-Do List
          </h1>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setFormData({
              title: '',
              description: '',
              priority: 'medium',
              due_date: '',
              status: 'not_started',
              requires_approval: false,
            });
            setShowAddForm(!showAddForm);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          Add Task
        </button>
      </div>

      {/* Add/Edit Task Form */}
      {showAddForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {editingId ? 'Edit Task' : 'New Task'}
          </h2>
          <form onSubmit={handleAddTask} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Task title"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Task description"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={formData.due_date}
                onChange={e => setFormData({ ...formData, due_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="waiting">Waiting</option>
                <option value="submitted">Submitted for Approval</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 mt-7">
                <input
                  type="checkbox"
                  checked={formData.requires_approval}
                  onChange={e => setFormData({ ...formData, requires_approval: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">Requires parent approval</span>
              </label>
            </div>

            <div className="md:col-span-2 flex gap-4">
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition font-medium"
              >
                {editingId ? 'Update Task' : 'Add Task'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditingId(null);
                }}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex gap-2">
        {['all', 'not_started', 'in_progress', 'completed'].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg transition capitalize ${
              statusFilter === status
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {status === 'all' ? 'All' : status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="divide-y divide-gray-200">
          {filteredTasks.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              <p>No tasks found</p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <div
                key={task.id}
                className={`p-6 hover:bg-gray-50 transition border-l-4 ${
                  task.priority === 'urgent'
                    ? 'border-red-500'
                    : task.priority === 'high'
                    ? 'border-orange-500'
                    : task.priority === 'medium'
                    ? 'border-blue-500'
                    : 'border-green-500'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <button
                      onClick={() => handleCompleteTask(task)}
                      className={`mt-1 p-2 rounded-lg transition flex-shrink-0 ${
                        task.status === 'completed'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-gray-100 text-gray-400 hover:bg-indigo-100 hover:text-indigo-600'
                      }`}
                    >
                      <CheckSquare className="h-5 w-5" />
                    </button>
                    <div className="flex-1">
                      <h3 className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          task.priority === 'urgent'
                            ? 'bg-red-100 text-red-700'
                            : task.priority === 'high'
                            ? 'bg-orange-100 text-orange-700'
                            : task.priority === 'medium'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {task.priority}
                        </span>
                        <span className="text-xs text-gray-600">
                          Due: {new Date(task.due_date).toLocaleDateString()}
                        </span>
                        {task.requires_approval && (
                          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                            Needs Approval
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEditTask(task)}
                      className="p-2 hover:bg-gray-200 rounded-lg transition"
                    >
                      <Edit2 className="h-5 w-5 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 hover:bg-red-100 rounded-lg transition"
                    >
                      <Trash2 className="h-5 w-5 text-red-600" />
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
