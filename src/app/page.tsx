'use client';

import React, { useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  MoreHorizontal,
  Clock,
  Star,
  StarOff,
  X,
  Check,
  Car,
  Users,
  Phone,
  AlertCircle,
  TrendingUp,
  Target,
  DollarSign,
  CalendarDays,
  GripVertical
} from 'lucide-react';
import { Card, CardHeader, Button, Input, Badge, ProgressBar, StatCard, Modal, Avatar } from '@/components/ui';
import { mockMetrics, mockFollowUps, mockCustomers } from '@/data/mockData';
import { CalendarEvent, Todo } from '@/types';
import { useAI } from '@/hooks/useAI';
import { generateDashboardBrief } from '@/lib/ai/actions';
import { AIInsightCard } from '@/components/ai/AIInsightCard';
import { getEvents, getTodos, addEvent, addTodo, toggleTodoState, toggleTodoPin, deleteTodo as deleteTodoAction } from '@/lib/actions/db';

const eventTypeColors: Record<CalendarEvent['type'], string> = {
  'appointment': '#3b82f6',
  'follow-up': '#fbbf24',
  'delivery': '#10b981',
  'reminder': '#a78bfa',
  'personal': '#f472b6',
};

const eventTypeLabels: Record<CalendarEvent['type'], string> = {
  'appointment': 'Appointment',
  'follow-up': 'Follow-up',
  'delivery': 'Delivery',
  'reminder': 'Reminder',
  'personal': 'Personal',
};

export default function DashboardPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isDayViewModalOpen, setIsDayViewModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isTodoModalOpen, setIsTodoModalOpen] = useState(false);
  const [newTodo, setNewTodo] = useState('');
  const [newEvent, setNewEvent] = useState({
    title: '',
    type: 'appointment' as CalendarEvent['type'],
    time: '',
    notes: '',
  });

  const { isLoading: isAIThinking, execute } = useAI();
  const [aiBrief, setAiBrief] = useState<string[]>([]);

  React.useEffect(() => {
    execute(generateDashboardBrief).then(res => {
      if (res) setAiBrief(res);
    });

    // Fetch live data from Supabase
    async function loadData() {
      const activeEvents = await getEvents();
      const activeTodos = await getTodos();
      setEvents(activeEvents);
      setTodos(activeTodos);
    }
    loadData();
  }, [execute]);

  const today = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const paddingDays = Array.from({ length: firstDay }, (_, i) => i);

  const formatDateKey = (day: number) => {
    return `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getEventsForDay = (day: number) => {
    const dateKey = formatDateKey(day);
    return events.filter(e => e.date === dateKey);
  };

  const isToday = (day: number) => {
    return day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleDayClick = (day: number) => {
    setSelectedDate(new Date(currentYear, currentMonth, day));
    setIsDayViewModalOpen(true);
  };

  const handleAddEvent = async () => {
    if (!newEvent.title || !selectedDate) return;

    const eventToSave = {
      title: newEvent.title,
      date: formatDateKey(selectedDate.getDate()),
      type: newEvent.type,
      time: newEvent.time,
      notes: newEvent.notes,
    };

    try {
      await addEvent(eventToSave);
      // Refresh to get the real UUID
      const activeEvents = await getEvents();
      setEvents(activeEvents);
      setNewEvent({ title: '', type: 'appointment', time: '', notes: '' });
      setIsEventModalOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTodo = async () => {
    if (!newTodo.trim()) return;

    try {
      await addTodo(newTodo, 'medium');
      // Refresh to get the real UUID
      const activeTodos = await getTodos();
      setTodos(activeTodos);
      setNewTodo('');
      setIsTodoModalOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTodo = async (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    await toggleTodoState(id, !todo.completed);
  };

  const togglePin = async (id: string) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    setTodos(todos.map(t => t.id === id ? { ...t, pinned: !t.pinned } : t));
    await toggleTodoPin(id, !todo.pinned);
  };

  const deleteTodo = async (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
    await deleteTodoAction(id);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  const todaysAppointments = events.filter(e => e.date === formatDateKey(today.getDate()));
  const overdueFollowUps = mockFollowUps.filter(f => f.status === 'pending' && new Date(f.nextContactDate) < today);
  const hotLeads = mockCustomers.filter(c => c.status === 'hot');
  const todaysTasks = todos.filter(t => !t.completed);

  const pinnedTodos = todos.filter(t => t.pinned && !t.completed);
  const unpinnedTodos = todos.filter(t => !t.pinned && !t.completed);
  const completedTodos = todos.filter(t => t.completed);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 mt-1">Your Personal Sales Command Center</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] rounded-xl">
            <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span className="text-sm text-gray-300">
              {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* AI Sales Brief */}
      {aiBrief.length > 0 && (
        <AIInsightCard title="Today's Sales Assistant" insights={aiBrief} />
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hover className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-xl bg-[rgba(59,130,246,0.15)]">
              <Car className="w-5 h-5 text-primary" />
            </div>
            <Badge variant="success">+2 this week</Badge>
          </div>
          <div className="text-3xl font-bold text-white">{mockMetrics.carsSold}</div>
          <div className="text-sm text-gray-500 mt-1">Cars Sold</div>
        </Card>

        <Card hover className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-xl bg-[rgba(251,191,36,0.15)]">
              <CalendarDays className="w-5 h-5 text-[#fbbf24]" />
            </div>
            <Badge variant="warning">+5 this week</Badge>
          </div>
          <div className="text-3xl font-bold text-white">{mockMetrics.appointmentsSet}</div>
          <div className="text-sm text-gray-500 mt-1">Appointments</div>
        </Card>

        <Card hover className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-xl bg-[rgba(16,185,129,0.15)]">
              <TrendingUp className="w-5 h-5 text-[#10b981]" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{mockMetrics.pendingDeals}</div>
          <div className="text-sm text-gray-500 mt-1">Pending Deals</div>
        </Card>

        <Card hover className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-xl bg-[rgba(139,92,246,0.15)]">
              <DollarSign className="w-5 h-5 text-[#8b5cf6]" />
            </div>
            <Badge variant="success">+12%</Badge>
          </div>
          <div className="text-3xl font-bold text-white">${(mockMetrics.commission / 1000).toFixed(1)}k</div>
          <div className="text-sm text-gray-500 mt-1">Est. Commission</div>
        </Card>
      </div>

      {/* Goal Progress */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Monthly Goal</h3>
            <p className="text-sm text-gray-500">{mockMetrics.carsSold} of {mockMetrics.monthlyGoal} units</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{mockMetrics.goalProgress}%</div>
            <div className="text-xs text-gray-500">Complete</div>
          </div>
        </div>
        <ProgressBar value={mockMetrics.goalProgress} color="#3b82f6" />
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-2 p-5">
          <CardHeader
            title="Calendar"
            action={
              <Button variant="ghost" size="sm" onClick={() => setIsEventModalOpen(true)}>
                <Plus className="w-4 h-4 mr-1" />
                Add Event
              </Button>
            }
          />

          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handlePrevMonth}
              className="p-2 rounded-lg hover:bg-[rgba(255,255,255,0.05)] text-gray-400 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-semibold text-white">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <button
              onClick={handleNextMonth}
              className="p-2 rounded-lg hover:bg-[rgba(255,255,255,0.05)] text-gray-400 hover:text-white transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {paddingDays.map(i => (
              <div key={`pad-${i}`} className="aspect-square" />
            ))}
            {days.map(day => {
              const dayEvents = getEventsForDay(day);
              return (
                <button
                  key={day}
                  onClick={() => handleDayClick(day)}
                  className={`
                    aspect-square relative rounded-xl flex-col items-center justify-start pt flex-2 transition-all duration-200
                    ${isToday(day) ? 'bg-primary text-white' : 'hover:bg-[rgba(255,255,255,0.05)] text-gray-300'}
                  `}
                >
                  <span className={`text-sm font-medium ${isToday(day) ? 'text-white' : ''}`}>
                    {day}
                  </span>
                  {dayEvents.length > 0 && (
                    <div className="flex gap-0.5 mt-1">
                      {dayEvents.slice(0, 3).map(e => (
                        <div
                          key={e.id}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: eventTypeColors[e.type] }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Daily Focus */}
        <Card className="p-5">
          <CardHeader title="Daily Focus" subtitle="Priority items today" />

          <div className="space-y-4">
            {/* Today's Appointments */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-white">Today&apos;s Appointments</span>
                <Badge variant="info">{todaysAppointments.length}</Badge>
              </div>
              {todaysAppointments.length > 0 ? (
                <div className="space-y-2">
                  {todaysAppointments.map(apt => (
                    <div
                      key={apt.id}
                      className="p-3 bg-[rgba(255,255,255,0.03)] rounded-xl border border-[rgba(255,255,255,0.06)]"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">{apt.title}</p>
                          {apt.time && (
                            <p className="text-xs text-gray-500 mt-1">{apt.time}</p>
                          )}
                        </div>
                        <Badge variant="info">{apt.time}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500">No appointments today</p>
              )}
            </div>

            {/* Overdue Follow-ups */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-[#ef4444]" />
                <span className="text-sm font-medium text-white">Overdue Follow-ups</span>
                <Badge variant="error">{overdueFollowUps.length}</Badge>
              </div>
              {overdueFollowUps.length > 0 ? (
                <div className="space-y-2">
                  {overdueFollowUps.slice(0, 3).map(fu => (
                    <div
                      key={fu.id}
                      className="p-3 bg-[rgba(239,68,68,0.05)] rounded-xl border border-[rgba(239,68,68,0.15)]"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">{fu.customerName}</p>
                          <p className="text-xs text-gray-500 mt-1">{fu.vehicleInterest}</p>
                        </div>
                        <Badge variant="hot">HOT</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500">All caught up!</p>
              )}
            </div>

            {/* Hot Leads */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-[#ff6b6b]" />
                <span className="text-sm font-medium text-white">Hot Leads</span>
                <Badge variant="hot">{hotLeads.length}</Badge>
              </div>
              <div className="flex -space-x-2">
                {hotLeads.slice(0, 4).map(lead => (
                  <Avatar key={lead.id} name={lead.fullName} size="sm" className="ring-2 ring-[#0B0B0F]" />
                ))}
                {hotLeads.length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-[#1a1a22] flex items-center justify-center text-xs text-gray-400 ring-2 ring-[#0B0B0F]">
                    +{hotLeads.length - 4}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Todo List */}
        <Card className="p-5">
          <CardHeader
            title="Tasks"
            action={
              <Button variant="ghost" size="sm" onClick={() => setIsTodoModalOpen(true)}>
                <Plus className="w-4 h-4 mr-1" />
                Add Task
              </Button>
            }
          />

          <div className="space-y-3">
            {/* Pinned */}
            {pinnedTodos.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Pinned</p>
                {pinnedTodos.map(todo => (
                  <div
                    key={todo.id}
                    className="group flex items-center gap-3 p-3 bg-[rgba(251,191,36,0.05)] border border-[rgba(251,191,36,0.15)] rounded-xl"
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className="flex-shrink-0 w-5 h-5 rounded-full border-2 border-[#fbbf24] flex items-center justify-center hover:bg-[#fbbf24] transition-colors"
                    >
                      {todo.completed && <div className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]" />}
                    </button>
                    <span className="flex-1 text-sm text-white">{todo.content}</span>
                    <button
                      onClick={() => togglePin(todo.id)}
                      className="text-[#fbbf24] opacity-60 hover:opacity-100 transition-opacity"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="text-gray-500 hover:text-[#ef4444] transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Unpinned */}
            {unpinnedTodos.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Tasks</p>
                {unpinnedTodos.map(todo => (
                  <div
                    key={todo.id}
                    className="group flex items-center gap-3 p-3 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl hover:border-[rgba(255,255,255,0.1)] transition-colors"
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className="flex-shrink-0 w-5 h-5 rounded-full border-2 border-gray-600 flex items-center justify-center hover:border-primary hover:bg-primary/20 transition-colors"
                    >
                      {todo.completed && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                    </button>
                    <span className="flex-1 text-sm text-gray-300">{todo.content}</span>
                    <button
                      onClick={() => togglePin(todo.id)}
                      className="text-gray-600 hover:text-[#fbbf24] transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="text-gray-500 hover:text-[#ef4444] transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Completed */}
            {completedTodos.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</p>
                {completedTodos.slice(0, 3).map(todo => (
                  <div
                    key={todo.id}
                    className="flex items-center gap-3 p-3 bg-[rgba(16,185,129,0.05)] border border-[rgba(16,185,129,0.1)] rounded-xl opacity-60"
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className="flex-shrink-0 w-5 h-5 rounded-full bg-[#10b981] flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </button>
                    <span className="flex-1 text-sm text-gray-400 line-through">{todo.content}</span>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="text-gray-500 hover:text-[#ef4444] transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Recent Activity / Quick Stats */}
        <Card className="p-5">
          <CardHeader title="Performance Snapshot" subtitle="This month's key metrics" />

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="text-2xl font-bold text-white">{mockMetrics.shownAppointments}</div>
              <div className="text-sm text-gray-500">Shown Appointments</div>
              <div className="text-xs text-[#10b981] mt-1">
                {Math.round((mockMetrics.shownAppointments / mockMetrics.appointmentsSet) * 100)}% show rate
              </div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="text-2xl font-bold text-white">{mockMetrics.closedDeals}</div>
              <div className="text-sm text-gray-500">Closed Deals</div>
              <div className="text-xs text-primary mt-1">
                {mockMetrics.closeRatio}% close ratio
              </div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="text-2xl font-bold text-white">${(mockMetrics.grossProfit / 1000).toFixed(1)}k</div>
              <div className="text-sm text-gray-500">Gross Profit</div>
              <div className="text-xs text-gray-500 mt-1">Total GPP</div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="text-2xl font-bold text-white">{mockMetrics.followUpCompletion}%</div>
              <div className="text-sm text-gray-500">Follow-up Rate</div>
              <div className="text-xs text-[#10b981] mt-1">Above target</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Day View Modal */}
      <Modal
        isOpen={isDayViewModalOpen}
        onClose={() => setIsDayViewModalOpen(false)}
        title={selectedDate ? `Schedule for ${selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}` : 'Daily Schedule'}
      >
        <div className="space-y-4">
          {selectedDate && getEventsForDay(selectedDate.getDate()).length > 0 ? (
            <div className="space-y-2">
              {getEventsForDay(selectedDate.getDate()).map(event => (
                <div key={event.id} className="p-3 bg-white/5 border border-white/10 rounded-xl relative overflow-hidden group">
                  <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl opacity-80" style={{ backgroundColor: eventTypeColors[event.type] }} />
                  <div className="flex justify-between items-start ml-2">
                    <div>
                      <h4 className="font-semibold text-white">{event.title}</h4>
                      {event.notes && <p className="text-sm text-gray-400 mt-0.5">{event.notes}</p>}
                    </div>
                    {event.time && (
                      <span className="text-xs font-medium px-2 py-1 bg-white/10 rounded-md text-gray-300 whitespace-nowrap ml-2">
                        {event.time}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400 text-sm bg-white/5 rounded-xl border border-white/5 border-dashed">
              No events scheduled for this day.
            </div>
          )}

          <div className="pt-4 mt-2 border-t border-white/10">
            <Button
              variant="primary"
              className="w-full"
              onClick={() => {
                setIsDayViewModalOpen(false);
                setIsEventModalOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Event
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Event Modal */}
      <Modal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        title={selectedDate ? `Add Event - ${selectedDate.toLocaleDateString()}` : 'Add Event'}
      >
        <div className="space-y-4">
          <Input
            label="Event Title"
            placeholder="e.g., Test drive with customer"
            value={newEvent.title}
            onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">
              Event Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(eventTypeLabels) as CalendarEvent['type'][]).map(type => (
                <button
                  key={type}
                  onClick={() => setNewEvent({ ...newEvent, type })}
                  className={`
                    px-3 py-2 rounded-lg text-xs font-medium transition-all
                    ${newEvent.type === type
                      ? 'bg-primary text-white'
                      : 'bg-[#1a1a22] text-gray-400 hover:text-white'
                    }
                  `}
                  style={newEvent.type === type ? {} : { border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  {eventTypeLabels[type]}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Time (optional)"
            type="time"
            value={newEvent.time}
            onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setIsEventModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleAddEvent}
            >
              Add Event
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Todo Modal */}
      <Modal
        isOpen={isTodoModalOpen}
        onClose={() => setIsTodoModalOpen(false)}
        title="Add New Task"
      >
        <div className="space-y-4">
          <Input
            label="Task"
            placeholder="What needs to be done?"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setIsTodoModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleAddTodo}
            >
              Add Task
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
