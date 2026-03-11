'use client';

import React, { useState } from 'react';
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  Car,
  Users,
  Phone,
  Clock,
  Flame,
  Star,
  Award,
  Calendar,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Activity
} from 'lucide-react';
import { Card, CardHeader, Button, Badge, ProgressBar, StatCard } from '@/components/ui';
import { mockMetrics, weeklyPerformance, salesBySource, salesByType } from '@/data/mockData';
import { useAI } from '@/hooks/useAI';
import { generateScoreboardCoaching } from '@/lib/ai/actions';
import { AICoachingBox } from '@/components/ai/AICoachingBox';
import { getCustomers, getFollowUps, getEvents, getSales } from '@/lib/actions/db';
import { Customer, FollowUp, CalendarEvent, Sale } from '@/types';

export default function ScoreboardPage() {
  const [timeRange, setTimeRange] = useState<'month' | 'quarter' | 'year'>('month');

  const { isLoading: isAILoading, execute: executeAI } = useAI();
  const [coachingInsights, setCoachingInsights] = useState<string[]>([]);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  const fetchCoaching = async (currentMissed: number) => {
    const res = await executeAI(() => generateScoreboardCoaching({
      ...mockMetrics,
      missedFollowUps: currentMissed,
    }));
    if (res) setCoachingInsights(res);
  };

  React.useEffect(() => {
    async function init() {
      const c = await getCustomers();
      const f = await getFollowUps();
      const e = await getEvents();
      const s = await getSales();
      setCustomers(c);
      setFollowUps(f);
      setEvents(e);
      setSales(s);

      const missed = f.filter(x => x.status === 'no-response').length;
      fetchCoaching(missed);
    }
    init();
  }, [executeAI]);

  const currentStreak = 5;
  const bestStreak = 12;
  const hotLeadsCount = customers.filter(c => c.status === 'hot').length;
  const missedFollowUps = followUps.filter(f => f.status === 'no-response').length;
  const realCarsSold = sales.length; // From real sales table!
  const totalCommission = sales.reduce((acc, sale) => acc + sale.commission, 0); // From real sales table!
  const realAppointments = events.filter(e => e.type === 'appointment').length || mockMetrics.appointmentsSet;
  const avgTimeToClose = 14; // days

  const maxRevenue = Math.max(...weeklyPerformance.map(w => w.revenue));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Scoreboard</h1>
          <p className="text-gray-500 mt-1">Track your performance. Crush your goals.</p>
        </div>
        <div className="flex items-center gap-2 bg-[#1a1a22] rounded-xl p-1">
          {(['month', 'quarter', 'year'] as const).map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${timeRange === range
                ? 'bg-primary text-white'
                : 'text-gray-400 hover:text-white'
                }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hover className="p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[rgba(59,130,246,0.1)] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-xl bg-[rgba(59,130,246,0.15)]">
              <Car className="w-5 h-5 text-primary" />
            </div>
            <div className="flex items-center gap-1 text-xs text-[#10b981]">
              <ArrowUpRight className="w-3 h-3" />
              +25%
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{realCarsSold}</div>
          <div className="text-sm text-gray-500 mt-1">Units Sold</div>
        </Card>

        <Card className="p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp className="w-16 h-16 text-primary" />
          </div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-2xl bg-primary/20">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-lg">
              <TrendingUp className="w-3 h-3" />
              +15%
            </div>
          </div>
          <div className="text-3xl font-bold text-white">${totalCommission.toLocaleString()}</div>
          <div className="text-sm text-gray-500 mt-1">Total Commission</div>
        </Card>

        <Card hover className="p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[rgba(251,191,36,0.1)] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-xl bg-[rgba(251,191,36,0.15)]">
              <Target className="w-5 h-5 text-[#fbbf24]" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{mockMetrics.closeRatio}%</div>
          <div className="text-sm text-gray-500 mt-1">Close Ratio</div>
        </Card>

        <Card hover className="p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[rgba(139,92,246,0.1)] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 rounded-xl bg-[rgba(139,92,246,0.15)]">
              <Phone className="w-5 h-5 text-[#8b5cf6]" />
            </div>
            <div className="flex items-center gap-1 text-xs text-[#10b981]">
              <ArrowUpRight className="w-3 h-3" />
              +8%
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{mockMetrics.followUpCompletion}%</div>
          <div className="text-sm text-gray-500 mt-1">Follow-up Rate</div>
        </Card>
      </div>

      {/* Goal Progress */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Monthly Goal Progress</h3>
            <p className="text-sm text-gray-500">{realCarsSold} of {mockMetrics.monthlyGoal} units sold</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-gradient">{mockMetrics.goalProgress}%</div>
          </div>
        </div>
        <ProgressBar value={mockMetrics.goalProgress} color="#3b82f6" className="h-3" />
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#ff6b6b]" />
            <span className="text-sm text-gray-400">Current Streak: <span className="text-white font-semibold">{currentStreak} deals</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-[#fbbf24]" />
            <span className="text-sm text-gray-400">Best Streak: <span className="text-white font-semibold">{bestStreak} deals</span></span>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly Performance */}
        <Card className="lg:col-span-2 p-5">
          <CardHeader title="Weekly Revenue" subtitle="Performance by week" />

          <div className="space-y-4">
            {weeklyPerformance.map((week, index) => {
              const percentage = (week.revenue / maxRevenue) * 100;

              return (
                <div key={week.week} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">{week.week}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-white font-medium">${(week.revenue / 1000).toFixed(0)}k</span>
                      <span className="text-[#10b981] text-xs">+{week.sales} sales</span>
                    </div>
                  </div>
                  <div className="h-8 bg-[rgba(255,255,255,0.05)] rounded-lg overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-[#60a5fa] rounded-lg transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Quick Stats */}
        <Card className="p-5">
          <CardHeader title="Key Metrics" subtitle="Performance indicators" />

          <div className="space-y-4">
            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Hot Leads</span>
                <Badge variant="hot">{hotLeadsCount}</Badge>
              </div>
              <div className="w-full h-2 bg-[rgba(255,255,255,0.05)] rounded-full">
                <div className="h-full w-1/3 bg-[#ff6b6b] rounded-full" />
              </div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Avg. Time to Close</span>
                <span className="text-white font-semibold">{avgTimeToClose} days</span>
              </div>
              <div className="w-full h-2 bg-[rgba(255,255,255,0.05)] rounded-full">
                <div className="h-full w-2/3 bg-primary rounded-full" />
              </div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Missed Follow-ups</span>
                <Badge variant="error">{missedFollowUps}</Badge>
              </div>
              <div className="w-full h-2 bg-[rgba(255,255,255,0.05)] rounded-full">
                <div
                  className="h-full bg-[#ef4444] rounded-full"
                  style={{ width: `${Math.min((missedFollowUps / 10) * 100, 100)}%` }}
                />
              </div>
            </div>

            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Show Rate</span>
                <span className="text-white font-semibold">
                  {Math.round((mockMetrics.shownAppointments / mockMetrics.appointmentsSet) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 bg-[rgba(255,255,255,0.05)] rounded-full">
                <div
                  className="h-full bg-[#10b981] rounded-full"
                  style={{ width: `${Math.round((mockMetrics.shownAppointments / mockMetrics.appointmentsSet) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Sales Breakdown */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* By Source */}
        <Card className="p-5">
          <CardHeader title="Sales by Source" subtitle="Where your deals come from" />

          <div className="space-y-4">
            {salesBySource.map((source, index) => (
              <div key={source.source} className="flex items-center gap-4">
                <div className="w-20 text-sm text-gray-400">{source.source}</div>
                <div className="flex-1">
                  <div className="h-6 bg-[rgba(255,255,255,0.05)] rounded-lg overflow-hidden relative">
                    <div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-[#60a5fa] rounded-lg"
                      style={{ width: `${source.percentage}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-end pr-2">
                      <span className="text-xs font-semibold text-white">{source.sales}</span>
                    </div>
                  </div>
                </div>
                <div className="w-12 text-right">
                  <span className="text-sm text-gray-400">{source.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* By Vehicle Type */}
        <Card className="p-5">
          <CardHeader title="Sales by Vehicle Type" subtitle="Your top performers" />

          <div className="space-y-4">
            {salesByType.map((type, index) => (
              <div key={type.type} className="flex items-center gap-4">
                <div className="w-20 text-sm text-gray-400">{type.type}</div>
                <div className="flex-1">
                  <div className="h-6 bg-[rgba(255,255,255,0.05)] rounded-lg overflow-hidden relative">
                    <div
                      className={`absolute inset-y-0 left-0 rounded-lg ${index === 0
                        ? 'bg-gradient-to-r from-[#10b981] to-[#34d399]'
                        : index === 1
                          ? 'bg-gradient-to-r from-primary to-[#60a5fa]'
                          : 'bg-gradient-to-r from-[#8b5cf6] to-[#a78bfa]'
                        }`}
                      style={{ width: `${type.percentage}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-end pr-2">
                      <span className="text-xs font-semibold text-white">{type.sales}</span>
                    </div>
                  </div>
                </div>
                <div className="w-12 text-right">
                  <span className="text-sm text-gray-400">{type.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Motivational & AI Coaching */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 bg-gradient-to-r from-[rgba(59,130,246,0.1)] to-[rgba(139,92,246,0.1)] border-[rgba(139,92,246,0.2)]">
          <div className="flex flex-col h-full justify-center space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-[rgba(255,255,255,0.1)]">
                <Trophy className="w-8 h-8 text-[#fbbf24]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Keep the momentum going!</h3>
                <p className="text-sm text-gray-400">
                  You&apos;re {mockMetrics.goalProgress}% of the way to your monthly goal.
                  {Math.max(0, mockMetrics.monthlyGoal - realCarsSold)} more deals to hit your target.
                </p>
              </div>
            </div>
            <Button variant="primary" className="self-start mt-2">
              <Activity className="w-4 h-4 mr-2" />
              View Details
            </Button>
          </div>
        </Card>

        <AICoachingBox
          insights={coachingInsights}
          isLoading={isAILoading}
          onRefresh={() => fetchCoaching(missedFollowUps)}
        />
      </div>
    </div>
  );
}
