'use client';

import React, { useState } from 'react';
import {
  Phone,
  MessageSquare,
  Mail,
  User,
  Calendar,
  Clock,
  AlertTriangle,
  Check,
  X,
  Plus,
  MoreHorizontal,
  ChevronRight,
  Sparkles,
  Car,
  Filter
} from 'lucide-react';
import { Card, CardHeader, Button, Input, Badge, Modal, Avatar, EmptyState, Tabs } from '@/components/ui';
import { FollowUp } from '@/types';
import { getFollowUps, updateFollowUp, addFollowUp } from '@/lib/actions/db';
import { useAI } from '@/hooks/useAI';
import { generateFollowUpMessage } from '@/lib/ai/actions';
import { AIMessageGenerator } from '@/components/ai/AIMessageGenerator';

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedFollowUp, setSelectedFollowUp] = useState<FollowUp | null>(null);

  const [newFollowUp, setNewFollowUp] = useState({
    customerName: '',
    vehicleInterest: '',
    lastContactDate: new Date().toISOString().split('T')[0],
    nextContactDate: '',
    leadTemp: 'warm',
    reason: '',
  });

  React.useEffect(() => {
    async function load() {
      const activeFollowUps = await getFollowUps();
      setFollowUps(activeFollowUps);
    }
    load();
  }, []);

  const { isLoading: isAIMessageLoading, execute: executeAIMessage } = useAI();
  const [generatedMessage, setGeneratedMessage] = useState<string>('');

  React.useEffect(() => {
    setGeneratedMessage('');
  }, [selectedFollowUp]);

  const handleGenerateMessage = async (type: 'text' | 'email', tone: string) => {
    if (!selectedFollowUp) return;
    const res = await executeAIMessage(() => generateFollowUpMessage(selectedFollowUp, type as any, tone as any));
    if (res) setGeneratedMessage(res);
  };

  const today = new Date().toISOString().split('T')[0];

  const overdueFollowUps = followUps.filter(f => f.status === 'pending' && f.nextContactDate < today);
  const dueToday = followUps.filter(f => f.status === 'pending' && f.nextContactDate === today);
  const upcoming = followUps.filter(f => f.status === 'pending' && f.nextContactDate > today);
  const completed = followUps.filter(f => f.status === 'completed');

  const filteredFollowUps = activeTab === 'all'
    ? followUps
    : activeTab === 'overdue'
      ? overdueFollowUps
      : activeTab === 'today'
        ? dueToday
        : activeTab === 'upcoming'
          ? upcoming
          : completed;

  const getStatusIcon = (status: FollowUp['status']) => {
    switch (status) {
      case 'completed': return <Check className="w-4 h-4 text-[#10b981]" />;
      case 'no-response': return <X className="w-4 h-4 text-gray-500" />;
      case 'sold': return <Car className="w-4 h-4 text-[#10b981]" />;
      case 'lost': return <X className="w-4 h-4 text-[#ef4444]" />;
      default: return <Clock className="w-4 h-4 text-[#fbbf24]" />;
    }
  };

  const getCommIcon = (type: FollowUp['communicationType']) => {
    switch (type) {
      case 'call': return <Phone className="w-4 h-4" />;
      case 'text': return <MessageSquare className="w-4 h-4" />;
      case 'email': return <Mail className="w-4 h-4" />;
      case 'in-person': return <User className="w-4 h-4" />;
      default: return <Phone className="w-4 h-4" />;
    }
  };

  const handleStatusChange = async (id: string, newStatus: FollowUp['status']) => {
    setFollowUps(followUps.map(f => f.id === id ? { ...f, status: newStatus } : f));
    try {
      await updateFollowUp(id, { status: newStatus });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddFollowUp = async () => {
    if (!newFollowUp.customerName || !newFollowUp.nextContactDate) return;

    try {
      await addFollowUp({
        customerName: newFollowUp.customerName,
        vehicleInterest: newFollowUp.vehicleInterest,
        lastContactDate: newFollowUp.lastContactDate,
        nextContactDate: newFollowUp.nextContactDate,
        leadTemp: newFollowUp.leadTemp as any,
        reason: newFollowUp.reason,
      });
      const updated = await getFollowUps();
      setFollowUps(updated);
      setIsAddModalOpen(false);
      setNewFollowUp({
        customerName: '',
        vehicleInterest: '',
        lastContactDate: new Date().toISOString().split('T')[0],
        nextContactDate: '',
        leadTemp: 'warm',
        reason: '',
      });
    } catch (e) {
      console.error(e);
    }
  };

  const getDaysUntil = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return { text: `${Math.abs(days)} days overdue`, color: 'text-[#ef4444]' };
    if (days === 0) return { text: 'Due today', color: 'text-[#fbbf24]' };
    if (days === 1) return { text: 'Due tomorrow', color: 'text-[#fbbf24]' };
    return { text: `In ${days} days`, color: 'text-gray-400' };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Follow-Ups</h1>
          <p className="text-gray-500 mt-1">Never let a lead slip away.</p>
        </div>
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Follow-up
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card hover className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[rgba(239,68,68,0.15)]">
              <AlertTriangle className="w-5 h-5 text-[#ef4444]" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{overdueFollowUps.length}</div>
              <div className="text-xs text-gray-500">Overdue</div>
            </div>
          </div>
        </Card>

        <Card hover className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[rgba(251,191,36,0.15)]">
              <Clock className="w-5 h-5 text-[#fbbf24]" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{dueToday.length}</div>
              <div className="text-xs text-gray-500">Due Today</div>
            </div>
          </div>
        </Card>

        <Card hover className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[rgba(59,130,246,0.15)]">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{upcoming.length}</div>
              <div className="text-xs text-gray-500">Upcoming</div>
            </div>
          </div>
        </Card>

        <Card hover className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[rgba(16,185,129,0.15)]">
              <Check className="w-5 h-5 text-[#10b981]" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{completed.length}</div>
              <div className="text-xs text-gray-500">Completed</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'pending', label: 'Pending' },
          { id: 'overdue', label: 'Overdue' },
          { id: 'today', label: 'Due Today' },
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'completed', label: 'Completed' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Follow-up List */}
      {filteredFollowUps.length > 0 ? (
        <div className="space-y-3">
          {filteredFollowUps.map(followUp => {
            const daysInfo = getDaysUntil(followUp.nextContactDate);
            const isOverdue = followUp.status === 'pending' && followUp.nextContactDate < today;

            return (
              <Card
                key={followUp.id}
                hover
                className={`p-4 ${isOverdue ? 'border-l-4 border-l-[#ef4444]' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <Avatar name={followUp.customerName} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-white">{followUp.customerName}</h3>
                      <Badge variant={followUp.leadTemp as 'hot' | 'warm' | 'cold'}>
                        {followUp.leadTemp.toUpperCase()}
                      </Badge>
                      {getStatusIcon(followUp.status)}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400 mb-2">
                      {followUp.vehicleInterest && (
                        <span className="flex items-center gap-1">
                          <Car className="w-3 h-3" />
                          {followUp.vehicleInterest}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        {getCommIcon(followUp.communicationType)}
                        {followUp.communicationType}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {followUp.nextContactDate}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500 mb-2">{followUp.reason}</p>

                    <div className={`text-xs ${daysInfo.color}`}>
                      {daysInfo.text}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {followUp.status === 'pending' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleStatusChange(followUp.id, 'completed')}
                        >
                          <Check className="w-3 h-3 mr-1" />
                          Complete
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedFollowUp(followUp)}
                        >
                          View
                        </Button>
                      </>
                    )}
                    {followUp.status === 'completed' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStatusChange(followUp.id, 'pending')}
                      >
                        Reopen
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Check className="w-8 h-8" />}
          title="No follow-ups here"
          description={
            activeTab === 'completed'
              ? "Complete some follow-ups to see them here."
              : "You're all caught up! Add a new follow-up."
          }
          action={
            <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Follow-up
            </Button>
          }
        />
      )}

      {/* View Selected Follow-up Modal */}
      <Modal
        isOpen={!!selectedFollowUp}
        onClose={() => setSelectedFollowUp(null)}
        title="Follow-up Details"
      >
        {selectedFollowUp && (
          <div className="space-y-4">
            <div className="p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl mb-4">
              <h3 className="text-lg font-semibold text-white mb-1">{selectedFollowUp.customerName}</h3>
              <p className="text-sm text-gray-400 mb-2">Interest: {selectedFollowUp.vehicleInterest || 'Unknown'}</p>
              <Badge variant={selectedFollowUp.leadTemp as 'hot' | 'warm' | 'cold'}>
                {selectedFollowUp.leadTemp.toUpperCase()} Lead
              </Badge>
            </div>

            <AIMessageGenerator
              message={generatedMessage}
              isLoading={isAIMessageLoading}
              onGenerate={handleGenerateMessage}
            />
          </div>
        )}
      </Modal>

      {/* Add Follow-up Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Follow-up"
      >
        <div className="space-y-4">
          <Input
            label="Customer Name"
            placeholder="John Smith"
            value={newFollowUp.customerName}
            onChange={e => setNewFollowUp(p => ({ ...p, customerName: e.target.value }))}
          />
          <Input
            label="Vehicle Interest"
            placeholder="e.g., 2024 Ford F-150"
            value={newFollowUp.vehicleInterest}
            onChange={e => setNewFollowUp(p => ({ ...p, vehicleInterest: e.target.value }))}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Last Contact"
              type="date"
              value={newFollowUp.lastContactDate}
              onChange={e => setNewFollowUp(p => ({ ...p, lastContactDate: e.target.value }))}
            />
            <Input
              label="Next Contact"
              type="date"
              value={newFollowUp.nextContactDate}
              onChange={e => setNewFollowUp(p => ({ ...p, nextContactDate: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">
              Lead Temperature
            </label>
            <div className="flex gap-2">
              {['hot', 'warm', 'cold'].map(temp => (
                <button
                  key={temp}
                  onClick={() => setNewFollowUp(p => ({ ...p, leadTemp: temp }))}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${newFollowUp.leadTemp === temp
                      ? 'bg-primary text-white'
                      : 'bg-[rgba(255,255,255,0.05)] text-gray-400 hover:text-white hover:bg-[rgba(255,255,255,0.1)]'
                    }`}
                >
                  {temp.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Reason for Follow-up"
            placeholder="e.g., Send payment quote"
            value={newFollowUp.reason}
            onChange={e => setNewFollowUp(p => ({ ...p, reason: e.target.value }))}
          />

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" className="flex-1" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" className="flex-1" onClick={handleAddFollowUp}>
              Add Follow-up
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
