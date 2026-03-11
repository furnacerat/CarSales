'use client';

import React, { useState } from 'react';
import {
  Car,
  Search,
  Filter,
  Plus,
  DollarSign,
  Users,
  Gauge,
  Fuel,
  Star,
  Check,
  X,
  Heart,
  Clock,
  GaugeCircle,
  Sparkles,
  ChevronDown,
  Grid,
  List
} from 'lucide-react';
import { Card, CardHeader, Button, Input, Badge, Modal, Select, EmptyState } from '@/components/ui';
import { mockCustomers } from '@/data/mockData';
import { Vehicle } from '@/types';
import { getVehicles, addVehiclesBulk } from '@/lib/actions/db';
import { useAI } from '@/hooks/useAI';
import { generateCarMatchExplanation, scrapeInventoryFromUrl } from '@/lib/ai/actions';
import { AIInsightCard } from '@/components/ai/AIInsightCard';
import { AILoadingState } from '@/components/ai/AILoadingState';

export default function CarMatchmakerPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  React.useEffect(() => {
    async function load() {
      const dbVehicles = await getVehicles();
      setVehicles(dbVehicles);
    }
    load();
  }, []);

  // URL Import State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const [importError, setImportError] = useState('');

  const { isLoading: isAILoading, execute: executeAI } = useAI();
  const [matchAnalysis, setMatchAnalysis] = useState<string[]>([]);

  React.useEffect(() => {
    setMatchAnalysis([]);
  }, [selectedVehicle]);

  const handleAnalyzeMatch = async () => {
    if (!selectedVehicle) return;
    const res = await executeAI(() => generateCarMatchExplanation(selectedVehicle));
    if (res) {
      const insights = [res.reason];
      if (res.alternative) insights.push(`Alternative: ${res.alternative}`);
      setMatchAnalysis(insights);
    }
  };

  const handleImportUrl = async () => {
    if (!importUrl) return;
    setImportError('');
    try {
      const extractedVehicles = await executeAI(() => scrapeInventoryFromUrl(importUrl));
      if (extractedVehicles && extractedVehicles.length > 0) {
        const newVehicles = extractedVehicles.map((v: any) => ({
          ...v,
          price: Number(v.price) || 0,
          mileage: Number(v.mileage) || 0,
          seats: Number(v.seats) || 5,
        }));

        await addVehiclesBulk(newVehicles);
        const updatedVehicles = await getVehicles();
        setVehicles(updatedVehicles);

        setIsImportModalOpen(false);
        setImportUrl('');
      } else {
        setImportError('No vehicles could be extracted from this URL.');
      }
    } catch (e: any) {
      setImportError(e.message || 'Failed to import inventory.');
    }
  };

  // Filter states
  const [filters, setFilters] = useState({
    budget: '',
    bodyStyle: '',
    seats: '',
    drivetrain: '',
    isNew: '',
    make: '',
  });

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch =
      v.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.year.toString().includes(searchQuery);

    const matchesBudget = !filters.budget || (
      filters.budget === 'under30' && v.price < 30000 ||
      filters.budget === '30to50' && v.price >= 30000 && v.price < 50000 ||
      filters.budget === '50to70' && v.price >= 50000 && v.price < 70000 ||
      filters.budget === 'over70' && v.price >= 70000
    );

    const matchesBody = !filters.bodyStyle || v.bodyStyle.toLowerCase() === filters.bodyStyle.toLowerCase();
    const matchesSeats = !filters.seats || v.seats >= parseInt(filters.seats);
    const matchesDrivetrain = !filters.drivetrain || v.drivetrain.toLowerCase().includes(filters.drivetrain.toLowerCase());
    const matchesNew = !filters.isNew || (filters.isNew === 'new' && v.isNew) || (filters.isNew === 'used' && !v.isNew);
    const matchesMake = !filters.make || v.make.toLowerCase() === filters.make.toLowerCase();

    return matchesSearch && matchesBudget && matchesBody && matchesSeats && matchesDrivetrain && matchesNew && matchesMake;
  });

  const uniqueMakes = [...new Set(vehicles.map(v => v.make))];
  const uniqueBodyStyles = [...new Set(vehicles.map(v => v.bodyStyle))];

  const calculateMatchScore = (vehicle: Vehicle) => {
    let score = 85;
    if (vehicle.condition === 'excellent') score += 10;
    if (vehicle.mileage < 10000) score += 5;
    return Math.min(score, 100);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Car Matchmaker</h1>
          <p className="text-gray-500 mt-1">Match customers to their perfect vehicle.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setIsFiltersOpen(!isFiltersOpen)}>
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button variant="secondary" onClick={() => setIsImportModalOpen(true)}>
            <Sparkles className="w-4 h-4 mr-2 text-[#a78bfa]" />
            Import from URL
          </Button>
          <Button variant="primary">
            <Plus className="w-4 h-4 mr-2" />
            Add Vehicle
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      {isFiltersOpen && (
        <Card className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Select
              label="Make"
              value={filters.make}
              onChange={(e) => setFilters({ ...filters, make: e.target.value })}
              options={[
                { value: '', label: 'All Makes' },
                ...uniqueMakes.map(m => ({ value: m.toLowerCase(), label: m }))
              ]}
            />
            <Select
              label="Budget"
              value={filters.budget}
              onChange={(e) => setFilters({ ...filters, budget: e.target.value })}
              options={[
                { value: '', label: 'Any Budget' },
                { value: 'under30', label: 'Under $30k' },
                { value: '30to50', label: '$30k - $50k' },
                { value: '50to70', label: '$50k - $70k' },
                { value: 'over70', label: '$70k+' },
              ]}
            />
            <Select
              label="Body Style"
              value={filters.bodyStyle}
              onChange={(e) => setFilters({ ...filters, bodyStyle: e.target.value })}
              options={[
                { value: '', label: 'Any Style' },
                ...uniqueBodyStyles.map(b => ({ value: b, label: b }))
              ]}
            />
            <Select
              label="Seats"
              value={filters.seats}
              onChange={(e) => setFilters({ ...filters, seats: e.target.value })}
              options={[
                { value: '', label: 'Any' },
                { value: '5', label: '5+ Seats' },
                { value: '7', label: '7+ Seats' },
              ]}
            />
            <Select
              label="New/Used"
              value={filters.isNew}
              onChange={(e) => setFilters({ ...filters, isNew: e.target.value })}
              options={[
                { value: '', label: 'All' },
                { value: 'new', label: 'New' },
                { value: 'used', label: 'Used' },
              ]}
            />
            <Select
              label="Drivetrain"
              value={filters.drivetrain}
              onChange={(e) => setFilters({ ...filters, drivetrain: e.target.value })}
              options={[
                { value: '', label: 'Any' },
                { value: 'awd', label: 'AWD' },
                { value: '4wd', label: '4WD' },
                { value: 'rwd', label: 'RWD' },
              ]}
            />
          </div>
        </Card>
      )}

      {/* Search and View Toggle */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a22] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all"
          />
        </div>
        <div className="flex items-center gap-1 bg-[#1a1a22] rounded-xl p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{filteredVehicles.length} vehicles found</p>
      </div>

      {/* Vehicle Grid/List */}
      {filteredVehicles.length > 0 ? (
        <div className={viewMode === 'grid' ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
          {filteredVehicles.map(vehicle => {
            const matchScore = calculateMatchScore(vehicle);

            if (viewMode === 'grid') {
              return (
                <Card
                  key={vehicle.id}
                  hover
                  className="overflow-hidden cursor-pointer"
                  onClick={() => setSelectedVehicle(vehicle)}
                >
                  {/* Vehicle Image Placeholder */}
                  <div className="h-40 bg-gradient-to-br from-[#1a1a22] to-[#2a2a3a] flex items-center justify-center relative">
                    <Car className="w-16 h-16 text-gray-600" />
                    <div className="absolute top-3 right-3 flex gap-2">
                      <Badge variant={vehicle.isNew ? 'success' : 'default'}>
                        {vehicle.isNew ? 'NEW' : 'USED'}
                      </Badge>
                    </div>
                    <div className="absolute top-3 left-3">
                      <div className="flex items-center gap-1 px-2 py-1 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm rounded-lg">
                        <Star className="w-3 h-3 text-[#fbbf24] fill-[#fbbf24]" />
                        <span className="text-xs font-semibold text-white">{matchScore}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{vehicle.year} {vehicle.make}</h3>
                        <p className="text-gray-400">{vehicle.model} {vehicle.trim}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <GaugeCircle className="w-3 h-3" />
                        {vehicle.mileage.toLocaleString()} mi
                      </span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Fuel className="w-3 h-3" />
                        {vehicle.fuelEconomy}
                      </span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {vehicle.seats} seats
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[rgba(255,255,255,0.06)]">
                      <div>
                        <span className="text-xl font-bold text-white">${vehicle.price.toLocaleString()}</span>
                        {vehicle.monthlyPayment && (
                          <span className="text-xs text-gray-500 ml-2">${vehicle.monthlyPayment}/mo</span>
                        )}
                      </div>
                      <Button variant="ghost" size="sm">
                        <Heart className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            } else {
              // List view
              return (
                <Card
                  key={vehicle.id}
                  hover
                  className="p-4 cursor-pointer"
                  onClick={() => setSelectedVehicle(vehicle)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 bg-gradient-to-br from-[#1a1a22] to-[#2a2a3a] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Car className="w-10 h-10 text-gray-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-white">{vehicle.year} {vehicle.make} {vehicle.model}</h3>
                        <Badge variant={vehicle.isNew ? 'success' : 'default'}>{vehicle.isNew ? 'NEW' : 'USED'}</Badge>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{vehicle.trim} • {vehicle.color}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><GaugeCircle className="w-3 h-3" />{vehicle.mileage.toLocaleString()} mi</span>
                        <span className="flex items-center gap-1"><Fuel className="w-3 h-3" />{vehicle.fuelEconomy}</span>
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{vehicle.seats} seats</span>
                        <span className="flex items-center gap-1"><Car className="w-3 h-3" />{vehicle.bodyStyle}</span>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        <Star className="w-4 h-4 text-[#fbbf24] fill-[#fbbf24]" />
                        <span className="text-sm font-semibold text-white">{matchScore}%</span>
                      </div>
                      <div className="text-xl font-bold text-white">${vehicle.price.toLocaleString()}</div>
                      {vehicle.monthlyPayment && (
                        <div className="text-xs text-gray-500">${vehicle.monthlyPayment}/mo</div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            }
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Car className="w-8 h-8" />}
          title="No vehicles found"
          description="Try adjusting your filters or add more inventory."
          action={
            <Button variant="primary">
              <Plus className="w-4 h-4 mr-2" />
              Add Vehicle
            </Button>
          }
        />
      )}

      {/* Vehicle Detail Modal */}
      <Modal
        isOpen={!!selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
        title={selectedVehicle ? `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}` : ''}
      >
        {selectedVehicle && (
          <div className="space-y-4">
            {/* Image */}
            <div className="h-48 bg-gradient-to-br from-[#1a1a22] to-[#2a2a3a] rounded-xl flex items-center justify-center">
              <Car className="w-20 h-20 text-gray-600" />
            </div>

            {/* Match Score & Analysis Trigger */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-center gap-2 p-3 bg-[rgba(251,191,36,0.1)] border border-[rgba(251,191,36,0.2)] rounded-xl">
                <Star className="w-5 h-5 text-[#fbbf24] fill-[#fbbf24]" />
                <span className="text-lg font-semibold text-white">{calculateMatchScore(selectedVehicle)}% Match</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleAnalyzeMatch}
                  disabled={isAILoading}
                  className="ml-auto text-[#fbbf24] hover:bg-[#fbbf24]/10 hover:text-[#fbbf24]"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyze Match
                </Button>
              </div>

              {isAILoading ? (
                <div className="bg-[#1a1a24]/80 p-4 rounded-xl border border-white/5">
                  <AILoadingState text="Analyzing vehicle fit..." />
                </div>
              ) : matchAnalysis.length > 0 ? (
                <AIInsightCard title="AI Match Explanation" insights={matchAnalysis} />
              ) : null}
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-[rgba(255,255,255,0.02)] rounded-xl">
                <div className="text-xs text-gray-500">Price</div>
                <div className="text-lg font-semibold text-white">${selectedVehicle.price.toLocaleString()}</div>
              </div>
              <div className="p-3 bg-[rgba(255,255,255,0.02)] rounded-xl">
                <div className="text-xs text-gray-500">Monthly</div>
                <div className="text-lg font-semibold text-white">${selectedVehicle.monthlyPayment || 'N/A'}/mo</div>
              </div>
              <div className="p-3 bg-[rgba(255,255,255,0.02)] rounded-xl">
                <div className="text-xs text-gray-500">Mileage</div>
                <div className="text-lg font-semibold text-white">{selectedVehicle.mileage.toLocaleString()} mi</div>
              </div>
              <div className="p-3 bg-[rgba(255,255,255,0.02)] rounded-xl">
                <div className="text-xs text-gray-500">Condition</div>
                <div className="text-lg font-semibold text-white capitalize">{selectedVehicle.condition}</div>
              </div>
            </div>

            {/* Specs */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Body Style</span>
                <span className="text-white">{selectedVehicle.bodyStyle}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Drivetrain</span>
                <span className="text-white">{selectedVehicle.drivetrain}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Fuel Economy</span>
                <span className="text-white">{selectedVehicle.fuelEconomy}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Seats</span>
                <span className="text-white">{selectedVehicle.seats}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Color</span>
                <span className="text-white">{selectedVehicle.color}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Stock #</span>
                <span className="text-white">{selectedVehicle.stockNumber}</span>
              </div>
            </div>

            {/* Special Notes */}
            {selectedVehicle.specialNotes && (
              <div className="p-3 bg-[rgba(59,130,246,0.1)] border border-[rgba(59,130,246,0.2)] rounded-xl">
                <div className="text-xs text-gray-500 mb-1">Special Notes</div>
                <div className="text-sm text-white">{selectedVehicle.specialNotes}</div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" onClick={() => setSelectedVehicle(null)}>
                Close
              </Button>
              <Button variant="primary" className="flex-1">
                Save to Customer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Import URL Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Import Inventory from URL"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-400">
            Enter a dealership URL to have the AI automatically extract and add the available inventory.
          </p>
          <Input
            label="Website URL"
            placeholder="https://exampledealership.com/inventory"
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
          />
          {importError && (
            <p className="text-xs text-[#ef4444]">{importError}</p>
          )}
          {isAILoading && (
            <div className="bg-[#1a1a24]/80 p-4 rounded-xl border border-white/5">
              <AILoadingState text="Extracting inventory data..." />
            </div>
          )}
          <div className="flex gap-3 pt-4">
            <Button variant="secondary" className="flex-1" onClick={() => setIsImportModalOpen(false)} disabled={isAILoading}>
              Cancel
            </Button>
            <Button variant="primary" className="flex-1" onClick={handleImportUrl} disabled={isAILoading || !importUrl}>
              <Sparkles className="w-4 h-4 mr-2" />
              Import with AI
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
