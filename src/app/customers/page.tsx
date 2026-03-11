'use client';

import React, { useState } from 'react';
import {
  Search,
  Plus,
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  Car,
  DollarSign,
  Heart,
  Users,
  Star,
  MoreHorizontal,
  X,
  Filter,
  User,
  Clock,
  Tag,
  Edit
} from 'lucide-react';
import { Card, CardHeader, Button, Input, Badge, Modal, Avatar, EmptyState } from '@/components/ui';
import { Customer, UserProfile } from '@/types';
import { getCustomers, addCustomer, addCustomerNote, addSale, addEvent, addFollowUp, getProfile } from '@/lib/actions/db';
import { useAI } from '@/hooks/useAI';
import { generateCustomerSummary } from '@/lib/ai/actions';
import { AISummaryPanel } from '@/components/ai/AISummaryPanel';

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddSaleOpen, setIsAddSaleOpen] = useState(false);
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);

  const [newSale, setNewSale] = useState({
    vehicleInterest: '',
    saleDate: new Date().toISOString().split('T')[0],
    salePrice: '',
    commission: ''
  });

  const [newContact, setNewContact] = useState({
    method: 'call',
    notes: '',
    followUpDate: '',
    followUpTime: ''
  });

  const [newNote, setNewNote] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [newCustomer, setNewCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    vehicleInterest: '',
    budgetRange: ''
  });

  const { isLoading: isAILoading, execute: executeAI } = useAI();
  const [aiAnalysis, setAiAnalysis] = useState<{ summary: string, nextMove: string } | null>(null);

  React.useEffect(() => {
    async function loadData() {
      const dbCustomers = await getCustomers();
      const p = await getProfile();
      setCustomers(dbCustomers);
      setProfile(p);
    }
    loadData();
  }, []);

  React.useEffect(() => {
    setAiAnalysis(null);
  }, [selectedCustomer]);

  const handleGenerateAISummary = async () => {
    if (!selectedCustomer) return;
    const res = await executeAI(() => generateCustomerSummary(selectedCustomer));
    if (res) setAiAnalysis(res);
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddNote = async () => {
    if (!newNote.trim() || !selectedCustomer) return;

    try {
      await addCustomerNote(selectedCustomer.id, newNote);

      const updatedCustomers = await getCustomers();
      setCustomers(updatedCustomers);
      setSelectedCustomer(updatedCustomers.find(c => c.id === selectedCustomer.id) || null);
      setNewNote('');
    } catch (error) {
      console.error('Failed to add note', error);
    }
  };

  const handleLogSale = async () => {
    if (!selectedCustomer || !newSale.salePrice || !newSale.commission) return;

    try {
      await addSale({
        customerId: selectedCustomer.id,
        vehicleInterest: newSale.vehicleInterest || selectedCustomer.vehiclesInterested[0] || 'Unknown Vehicle',
        saleDate: newSale.saleDate,
        salePrice: Number(newSale.salePrice),
        commission: Number(newSale.commission),
      });

      // Clear sale form 
      setIsAddSaleOpen(false);
      setNewSale({
        vehicleInterest: '',
        saleDate: new Date().toISOString().split('T')[0],
        salePrice: '',
        commission: profile?.commissionRate ? profile.commissionRate.toString() : ''
      });

    } catch (e) {
      console.error('Failed to log sale', e);
    }
  }

  const handleLogContact = async () => {
    if (!selectedCustomer || !newContact.notes) return;

    try {
      // 1. Add note about contact
      const contactNote = `[${newContact.method.toUpperCase()}] ${newContact.notes}`;
      await addCustomerNote(selectedCustomer.id, contactNote);

      // 2. If follow up date is set, add a calendar event and follow up
      if (newContact.followUpDate) {
        await addEvent({
          title: `Follow up with ${selectedCustomer.fullName}`,
          date: newContact.followUpDate,
          time: newContact.followUpTime || '12:00',
          type: 'follow-up',
          customerId: selectedCustomer.id,
          notes: `Follow up regarding previous ${newContact.method}.`
        });

        await addFollowUp({
          customerId: selectedCustomer.id,
          customerName: selectedCustomer.fullName,
          vehicleInterest: selectedCustomer.vehiclesInterested[0] || '',
          nextContactDate: newContact.followUpDate,
          leadTemp: selectedCustomer.status,
          source: 'System',
          communicationType: newContact.method as any,
          reason: 'Scheduled standard follow up',
          status: 'pending'
        });
      }

      // 3. Refresh customer data
      const updatedCustomers = await getCustomers();
      setCustomers(updatedCustomers);
      setSelectedCustomer(updatedCustomers.find(c => c.id === selectedCustomer.id) || null);

      setIsAddContactOpen(false);
      setNewContact({
        method: 'call',
        notes: '',
        followUpDate: '',
        followUpTime: ''
      });
    } catch (error) {
      console.error('Failed to log contact', error);
    }
  };

  const handleAddCustomer = async () => {
    if (!newCustomer.fullName) return;

    const customerToSave = {
      fullName: newCustomer.fullName,
      email: newCustomer.email,
      phone: newCustomer.phone,
      status: 'cold' as const,
      vehiclesInterested: newCustomer.vehicleInterest ? [newCustomer.vehicleInterest] : [],
      budgetRange: newCustomer.budgetRange,
      preferredContact: 'phone' as const,
      notes: [],
    };

    try {
      await addCustomer(customerToSave);
      const updatedCustomers = await getCustomers();
      setCustomers(updatedCustomers);

      setNewCustomer({
        fullName: '',
        phone: '',
        email: '',
        vehicleInterest: '',
        budgetRange: ''
      });
      setIsAddModalOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const statusColors = {
    hot: { bg: 'rgba(255,107,107,0.15)', text: '#ff6b6b' },
    warm: { bg: 'rgba(251,191,36,0.15)', text: '#fbbf24' },
    cold: { bg: 'rgba(96,165,250,0.15)', text: '#60a5fa' },
  };

  const contactIcons = {
    phone: Phone,
    text: MessageSquare,
    email: Mail,
    'in-person': User,
    call: Phone,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Customer Memory</h1>
          <p className="text-gray-500 mt-1">Remember every detail. Close more deals.</p>
        </div>
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a22] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {[
              { value: 'all', label: 'All' },
              { value: 'hot', label: 'Hot' },
              { value: 'warm', label: 'Warm' },
              { value: 'cold', label: 'Cold' },
            ].map(filter => (
              <button
                key={filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${statusFilter === filter.value
                  ? 'bg-primary text-white'
                  : 'bg-[rgba(255,255,255,0.05)] text-gray-400 hover:text-white'
                  }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Customer Grid */}
      {filteredCustomers.length > 0 ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCustomers.map(customer => {
            const ContactIcon = contactIcons[customer.preferredContact] || Phone;

            return (
              <Card
                key={customer.id}
                hover
                className="p-5 cursor-pointer"
                onClick={() => setSelectedCustomer(customer)}
              >
                <div className="flex items-start gap-4">
                  <Avatar name={customer.fullName} size="lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-white truncate">{customer.fullName}</h3>
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: statusColors[customer.status].text }}
                      />
                    </div>
                    <p className="text-sm text-gray-500 truncate">{customer.email}</p>
                    <p className="text-sm text-gray-500">{customer.phone}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.06)]">
                  <div className="flex items-center gap-2 mb-2">
                    <Car className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-300 truncate">
                      {customer.vehiclesInterested[0] || 'No vehicle interest'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-400">{customer.budgetRange}</span>
                    </div>
                    <Badge variant={customer.status as 'hot' | 'warm' | 'cold'}>
                      {customer.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                {customer.nextFollowUp && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    Follow-up: {customer.nextFollowUp}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Users className="w-8 h-8" />}
          title="No customers found"
          description="Add your first customer to start building your memory bank."
          action={
            <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          }
        />
      )}

      {/* Customer Detail Panel */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedCustomer(null)}
          />
          <div className="relative w-full max-w-xl bg-[#111117] border-l border-[rgba(255,255,255,0.06)] overflow-y-auto animate-slide-in">
            <div className="sticky top-0 bg-[#111117] border-b border-[rgba(255,255,255,0.06)] p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={selectedCustomer.fullName} size="lg" />
                <div>
                  <h2 className="text-xl font-semibold text-white">{selectedCustomer.fullName}</h2>
                  <Badge variant={selectedCustomer.status as 'hot' | 'warm' | 'cold'}>
                    {selectedCustomer.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-2 rounded-lg hover:bg-[rgba(255,255,255,0.05)] text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => window.location.href = `tel:${selectedCustomer.phone}`}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => window.location.href = `sms:${selectedCustomer.phone}`}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Text
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-[2] border-primary/20 bg-primary/10 text-white hover:bg-primary/20"
                  onClick={() => setIsAddContactOpen(true)}
                >
                  <Phone className="w-4 h-4 mr-2 text-primary" />
                  Log Contact
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-[1] bg-emerald-500 hover:bg-emerald-600 text-white border-none"
                  onClick={() => {
                    setIsAddSaleOpen(true);
                    if (profile?.commissionRate) {
                      setNewSale(p => ({ ...p, commission: profile.commissionRate!.toString() }));
                    }
                  }}
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Sale
                </Button>
              </div>

              {/* Log Contact Form inline */}
              {isAddContactOpen && (
                <Card className="p-4 border-primary/30 bg-primary/5">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" />
                    Log Contact & Schedule Follow-up
                  </h3>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      {['call', 'text', 'email', 'in-person'].map((method) => (
                        <button
                          key={method}
                          onClick={() => setNewContact(prev => ({ ...prev, method }))}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${newContact.method === method
                            ? 'bg-primary text-white'
                            : 'bg-[rgba(255,255,255,0.05)] text-gray-400 hover:text-white hover:bg-[rgba(255,255,255,0.1)]'
                            }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                    <Input
                      label="Contact Notes"
                      placeholder="What did you discuss?"
                      value={newContact.notes}
                      onChange={e => setNewContact(p => ({ ...p, notes: e.target.value }))}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Follow-up Date (Optional)"
                        type="date"
                        value={newContact.followUpDate}
                        onChange={e => setNewContact(p => ({ ...p, followUpDate: e.target.value }))}
                      />
                      <Input
                        label="Time (Optional)"
                        type="time"
                        value={newContact.followUpTime}
                        onChange={e => setNewContact(p => ({ ...p, followUpTime: e.target.value }))}
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button variant="secondary" size="sm" className="flex-1" onClick={() => setIsAddContactOpen(false)}>
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm" className="flex-1 bg-primary hover:bg-primary/90 border-none text-white" onClick={handleLogContact}>
                        Save
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {/* Log Sale Form inline */}
              {isAddSaleOpen && (
                <Card className="p-4 border-emerald-500/30 bg-emerald-500/5">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    Record Vehicle Sale
                  </h3>
                  <div className="space-y-3">
                    <Input
                      label="Vehicle Sold"
                      placeholder="e.g. 2024 Ford F-150"
                      value={newSale.vehicleInterest}
                      onChange={e => setNewSale(p => ({ ...p, vehicleInterest: e.target.value }))}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Sale Price ($)"
                        type="number"
                        placeholder="45000"
                        value={newSale.salePrice}
                        onChange={e => setNewSale(p => ({ ...p, salePrice: e.target.value }))}
                      />
                      <Input
                        label="Commission ($)"
                        type="number"
                        placeholder="500"
                        value={newSale.commission}
                        onChange={e => setNewSale(p => ({ ...p, commission: e.target.value }))}
                      />
                    </div>
                    <Input
                      label="Date Sold"
                      type="date"
                      value={newSale.saleDate}
                      onChange={e => setNewSale(p => ({ ...p, saleDate: e.target.value }))}
                    />
                    <div className="flex gap-2 pt-2">
                      <Button variant="secondary" size="sm" className="flex-1" onClick={() => setIsAddSaleOpen(false)}>
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm" className="flex-1 bg-green-500 hover:bg-green-600 border-none text-white" onClick={handleLogSale}>
                        Save Sale
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {/* AI Analysis Panel */}
              <div className="flex justify-end">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleGenerateAISummary}
                  disabled={isAILoading}
                  className="bg-[#a78bfa]/10 text-[#a78bfa] border-[#a78bfa]/20 hover:bg-[#a78bfa]/20"
                >
                  Generate AI Analysis
                </Button>
              </div>

              {(aiAnalysis || isAILoading) && (
                <AISummaryPanel
                  summary={aiAnalysis?.summary}
                  nextMove={aiAnalysis?.nextMove}
                  isLoading={isAILoading}
                />
              )}

              {/* Contact Info */}
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Contact Info</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-300">{selectedCustomer.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-300">{selectedCustomer.email}</span>
                  </div>
                  {selectedCustomer.birthday && (
                    <div className="flex items-center gap-3">
                      <Star className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-300">Birthday: {selectedCustomer.birthday}</span>
                    </div>
                  )}
                </div>
              </Card>

              {/* Vehicle Interest */}
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Vehicle Interest</h3>
                <div className="space-y-2">
                  {selectedCustomer.vehiclesInterested.map((vehicle, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Car className="w-4 h-4 text-primary" />
                      <span className="text-sm text-gray-300">{vehicle}</span>
                    </div>
                  ))}
                </div>
                {selectedCustomer.budgetRange && (
                  <div className="mt-3 pt-3 border-t border-[rgba(255,255,255,0.06)]">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-400">Budget: {selectedCustomer.budgetRange}</span>
                    </div>
                    {selectedCustomer.paymentGoal && (
                      <span className="text-xs text-gray-500 ml-6">({selectedCustomer.paymentGoal}/mo)</span>
                    )}
                  </div>
                )}
              </Card>

              {/* Personal Details */}
              {(selectedCustomer.spouseName || selectedCustomer.familyNotes || selectedCustomer.hobbies || selectedCustomer.work) && (
                <Card className="p-4">
                  <h3 className="text-sm font-semibold text-white mb-3">Personal Details</h3>
                  <div className="space-y-3">
                    {selectedCustomer.spouseName && (
                      <div className="flex items-center gap-3">
                        <Heart className="w-4 h-4 text-[#f472b6]" />
                        <span className="text-sm text-gray-300">Spouse: {selectedCustomer.spouseName}</span>
                      </div>
                    )}
                    {selectedCustomer.familyNotes && (
                      <div className="flex items-center gap-3">
                        <Users className="w-4 h-4 text-[#a78bfa]" />
                        <span className="text-sm text-gray-300">{selectedCustomer.familyNotes}</span>
                      </div>
                    )}
                    {selectedCustomer.hobbies && (
                      <div className="flex items-center gap-3">
                        <Star className="w-4 h-4 text-[#fbbf24]" />
                        <span className="text-sm text-gray-300">{selectedCustomer.hobbies}</span>
                      </div>
                    )}
                    {selectedCustomer.work && (
                      <div className="flex items-center gap-3">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-300">{selectedCustomer.work}</span>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {/* Notes Timeline */}
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Notes</h3>

                <div className="space-y-3 mb-4">
                  {selectedCustomer.notes.map(note => (
                    <div
                      key={note.id}
                      className="p-3 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.06)] rounded-xl"
                    >
                      <p className="text-sm text-gray-300">{note.content}</p>
                      <span className="text-xs text-gray-500 mt-1 block">{note.createdAt}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a note..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                    className="flex-1 px-3 py-2 bg-[#1a1a22] border border-[rgba(255,255,255,0.08)] rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary"
                  />
                  <Button variant="primary" size="sm" onClick={handleAddNote}>
                    Add
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Customer"
      >
        <div className="space-y-4">
          <Input
            label="Full Name"
            placeholder="John Smith"
            value={newCustomer.fullName}
            onChange={e => setNewCustomer(prev => ({ ...prev, fullName: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              placeholder="(555) 123-4567"
              value={newCustomer.phone}
              onChange={e => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
            />
            <Input
              label="Email"
              placeholder="john@email.com"
              type="email"
              value={newCustomer.email}
              onChange={e => setNewCustomer(prev => ({ ...prev, email: e.target.value }))}
            />
          </div>
          <Input
            label="Vehicle Interest"
            placeholder="e.g., 2024 Ford F-150"
            value={newCustomer.vehicleInterest}
            onChange={e => setNewCustomer(prev => ({ ...prev, vehicleInterest: e.target.value }))}
          />
          <Input
            label="Budget Range"
            placeholder="e.g., $40,000 - $55,000"
            value={newCustomer.budgetRange}
            onChange={e => setNewCustomer(prev => ({ ...prev, budgetRange: e.target.value }))}
          />

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" className="flex-1" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" className="flex-1" onClick={handleAddCustomer}>
              Add Customer
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
