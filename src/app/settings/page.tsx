'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Palette,
  Bell,
  Calendar,
  Database,
  Building,
  Code,
  Moon,
  Sun,
  ChevronRight,
  Download,
  Upload,
  RefreshCw,
  Shield,
  HelpCircle,
  LogOut,
  Loader2
} from 'lucide-react';
import { Card, CardHeader, Button, Input, Badge, Avatar } from '@/components/ui';
import { getProfile, updateProfileSettings } from '@/lib/actions/db';
import { UserProfile } from '@/types';

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [accentColor, setAccentColor] = useState('#3b82f6');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [notifications, setNotifications] = useState({
    followUpReminders: true,
    newLeads: true,
    dailyDigest: false,
    soundEffects: true,
  });

  useEffect(() => {
    async function load() {
      const p = await getProfile();
      if (p) {
        setProfile(p);
        setAccentColor(p.accentColor || '#3b82f6');
      }
      setIsLoading(false);
    }
    load();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    try {
      await updateProfileSettings({
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        phone: formData.get('phone') as string,
      });
      // optionally trigger a toast
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDealership = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    try {
      await updateProfileSettings({
        dealershipName: formData.get('dealershipName') as string,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCommission = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    try {
      await updateProfileSettings({
        commissionRate: Number(formData.get('commissionRate')),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const saveColor = async (color: string) => {
    setAccentColor(color);
    await updateProfileSettings({ accentColor: color });
  };

  const colorOptions = [
    { value: '#3b82f6', name: 'Electric Blue', gradient: 'from-primary to-[#60a5fa]' },
    { value: '#10b981', name: 'Emerald', gradient: 'from-[#10b981] to-[#34d399]' },
    { value: '#f59e0b', name: 'Luxury Gold', gradient: 'from-[#f59e0b] to-[#fbbf24]' },
    { value: '#ef4444', name: 'Performance Red', gradient: 'from-[#ef4444] to-[#f87171]' },
    { value: '#8b5cf6', name: 'Royal Purple', gradient: 'from-[#8b5cf6] to-[#a78bfa]' },
  ];

  const SettingItem = ({
    icon,
    title,
    description,
    action
  }: {
    icon: React.ReactNode;
    title: string;
    description?: string;
    action?: React.ReactNode;
  }) => (
    <div className="flex items-center justify-between p-4 hover:bg-[rgba(255,255,255,0.02)] rounded-xl transition-colors">
      <div className="flex items-center gap-4">
        <div className="p-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-gray-400">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-medium text-white">{title}</h3>
          {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-500 mt-1">Customize your SalesDrive experience.</p>
      </div>

      {/* Loader */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      )}

      {/* Profile Section */}
      {!isLoading && profile && (
        <Card className="p-5">
          <CardHeader title="Profile" subtitle="Your personal information" />

          <form onSubmit={handleSaveProfile} className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex items-center gap-4">
              <Avatar name={profile.name} size="lg" />
              <div>
                <Button type="button" variant="secondary" size="sm">Change Photo</Button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                name="name"
                defaultValue={profile.name}
              />
              <Input
                label="Email"
                name="email"
                defaultValue={profile.email}
                type="email"
                disabled
              />
              <Input
                label="Phone"
                name="phone"
                defaultValue={profile.phone}
              />
            </div>

            <div className="mt-6 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-[rgba(255,255,255,0.06)] flex items-end h-full">
              <Button type="submit" variant="primary" disabled={isSaving}>
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Commission Settings */}
      {!isLoading && profile && (
        <Card className="p-5">
          <CardHeader title="Commission Configuration" subtitle="Set your default commission rate to auto-calculate metrics" />
          <form className="flex flex-col md:flex-row items-end gap-6" onSubmit={handleSaveCommission}>
            <div className="flex-1 w-full md:w-auto">
              <Input
                label="Base Commission ($)"
                name="commissionRate"
                type="number"
                defaultValue={profile.commissionRate || ''}
                placeholder="e.g. 500"
              />
            </div>
            <div className="w-full md:w-auto pb-1 border-t md:border-none border-[rgba(255,255,255,0.06)] pt-4 md:pt-0">
              <Button type="submit" variant="primary" disabled={isSaving}>
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Rate
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Appearance */}
      {!isLoading && profile && (
        <Card className="p-5">
          <CardHeader title="Appearance" subtitle="Customize the look and feel" />

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-3">Accent Color</label>
              <div className="flex flex-wrap gap-3">
                {colorOptions.map(color => (
                  <button
                    key={color.value}
                    onClick={() => saveColor(color.value)}
                    className={`
                      w-12 h-12 rounded-xl transition-all
                      bg-gradient-to-br ${color.gradient}
                      ${accentColor === color.value ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111117] scale-110' : 'hover:scale-105'}
                    `}
                  />
                ))}
              </div>
            </div>

            <SettingItem
              icon={<Moon className="w-5 h-5" />}
              title="Dark Mode"
              description="Always on for that premium feel"
              action={
                <div className="flex items-center gap-2 opacity-50 cursor-not-allowed" title="Dark mode is natively enforced for the premium aesthetic.">
                  <div className="w-12 h-6 bg-primary rounded-full p-1 cursor-not-allowed">
                    <div className="w-4 h-4 bg-white rounded-full ml-6" />
                  </div>
                </div>
              }
            />
          </div>
        </Card>
      )}

      {/* Notifications */}
      <Card className="p-5">
        <CardHeader title="Notifications" subtitle="Control your alerts" />

        <div className="space-y-2">
          <SettingItem
            icon={<Bell className="w-5 h-5" />}
            title="Follow-up Reminders"
            description="Get notified before scheduled follow-ups"
            action={
              <button
                onClick={() => setNotifications({ ...notifications, followUpReminders: !notifications.followUpReminders })}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${notifications.followUpReminders ? 'bg-primary' : 'bg-[#2a2a3a]'
                  }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${notifications.followUpReminders ? 'translate-x-6' : ''
                  }`} />
              </button>
            }
          />

          <SettingItem
            icon={<User className="w-5 h-5" />}
            title="New Leads"
            description="Alerts when new customers are added"
            action={
              <button
                onClick={() => setNotifications({ ...notifications, newLeads: !notifications.newLeads })}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${notifications.newLeads ? 'bg-primary' : 'bg-[#2a2a3a]'
                  }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${notifications.newLeads ? 'translate-x-6' : ''
                  }`} />
              </button>
            }
          />

          <SettingItem
            icon={<Calendar className="w-5 h-5" />}
            title="Daily Digest"
            description="Morning summary of your day"
            action={
              <button
                onClick={() => setNotifications({ ...notifications, dailyDigest: !notifications.dailyDigest })}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${notifications.dailyDigest ? 'bg-primary' : 'bg-[#2a2a3a]'
                  }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${notifications.dailyDigest ? 'translate-x-6' : ''
                  }`} />
              </button>
            }
          />
        </div>
      </Card>

      {/* Calendar */}
      <Card className="p-5">
        <CardHeader title="Calendar" subtitle="Default calendar behavior" />

        <div className="space-y-2">
          <SettingItem
            icon={<Calendar className="w-5 h-5" />}
            title="Default View"
            description="Monthly calendar view"
            action={
              <Button variant="ghost" size="sm">
                Monthly <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            }
          />

          <SettingItem
            icon={<RefreshCw className="w-5 h-5" />}
            title="Sync Follow-ups"
            description="Automatically show follow-ups on calendar"
            action={
              <button className="w-12 h-6 bg-primary rounded-full p-1">
                <div className="w-4 h-4 bg-white rounded-full ml-6" />
              </button>
            }
          />
        </div>
      </Card>

      {/* Data */}
      <Card className="p-5">
        <CardHeader title="Data Management" subtitle="Import, export, and backup" />

        <div className="space-y-2">
          <SettingItem
            icon={<Download className="w-5 h-5" />}
            title="Export Data"
            description="Download all your data as JSON"
            action={
              <Button variant="secondary" size="sm">
                Export
              </Button>
            }
          />

          <SettingItem
            icon={<Upload className="w-5 h-5" />}
            title="Import Data"
            description="Restore from a backup file"
            action={
              <Button variant="secondary" size="sm">
                Import
              </Button>
            }
          />
        </div>
      </Card>

      {/* Integrations */}
      <Card className="p-5">
        <CardHeader title="Integrations" subtitle="Connect with other services" />

        <div className="space-y-2">
          <SettingItem
            icon={<Database className="w-5 h-5" />}
            title="Supabase"
            description="Cloud database (coming soon)"
            action={
              <Badge variant="info">Coming Soon</Badge>
            }
          />

          <SettingItem
            icon={<Code className="w-5 h-5" />}
            title="API Access"
            description="Build custom integrations"
            action={
              <Badge variant="info">Coming Soon</Badge>
            }
          />
        </div>
      </Card>

      {/* Dealership Info */}
      {!isLoading && profile && (
        <Card className="p-5">
          <CardHeader title="Dealership" subtitle="Your workplace information" />

          <form onSubmit={handleSaveDealership}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input name="dealershipName" label="Dealership Name" defaultValue={profile.dealershipName} />
              <Input label="Address" placeholder="123 Main St, City, ST" />
              <Input label="Phone" placeholder="(555) 000-0000" />
              <Input label="Website" placeholder="www.dealership.com" />
            </div>

            <div className="mt-6 pt-4 border-t border-[rgba(255,255,255,0.06)]">
              <Button type="submit" variant="secondary" disabled={isSaving}>
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Dealership Info
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Support */}
      <Card className="p-5">
        <CardHeader title="Support" subtitle="Help and resources" />

        <div className="space-y-2">
          <SettingItem
            icon={<HelpCircle className="w-5 h-5" />}
            title="Help Center"
            description="FAQs and guides"
            action={
              <ChevronRight className="w-5 h-5 text-gray-500" />
            }
          />

          <SettingItem
            icon={<Shield className="w-5 h-5" />}
            title="Privacy Policy"
            action={
              <ChevronRight className="w-5 h-5 text-gray-500" />
            }
          />

          <SettingItem
            icon={<LogOut className="w-5 h-5" />}
            title="Sign Out"
            action={
              <ChevronRight className="w-5 h-5 text-gray-500" />
            }
          />
        </div>
      </Card>

      {/* Version Info */}
      <div className="text-center py-6">
        <p className="text-sm text-gray-600">SalesDrive CRM v1.0.0</p>
        <p className="text-xs text-gray-700 mt-1">Built for closers. Driven by results.</p>
      </div>
    </div>
  );
}
