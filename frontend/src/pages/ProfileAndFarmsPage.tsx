import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Plus,
  Sprout,
  Trash2,
  User,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import {
  addCropToMyFarm,
  createMyFarm,
  deleteMyCrop,
  deleteMyFarm,
  fetchMyFarms,
  updateMyProfile,
} from '@/services/authService';
import type { FarmRecord } from '@/types/auth';
import type { RouteId } from '@/types/navigation';

interface ProfileAndFarmsPageProps {
  onNavigate: (route: RouteId) => void;
}

export function ProfileAndFarmsPage({
  onNavigate,
}: ProfileAndFarmsPageProps) {
  const { farmer, setFarmerProfile } = useAuth();

  const [fullName, setFullName] = useState(farmer?.full_name ?? '');
  const [email, setEmail] = useState(farmer?.email ?? '');
  const [phone, setPhone] = useState(farmer?.phone_number ?? '');
  const [village, setVillage] = useState(farmer?.village ?? '');
  const [district, setDistrict] = useState(farmer?.district ?? '');
  const [stateName, setStateName] = useState(farmer?.state ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [farms, setFarms] = useState<FarmRecord[]>([]);
  const [farmsLoading, setFarmsLoading] = useState(true);
  const [farmsError, setFarmsError] = useState<string | null>(null);

  // Add Farm state
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [farmName, setFarmName] = useState('');
  const [farmVillage, setFarmVillage] = useState('');
  const [farmDistrict, setFarmDistrict] = useState('');
  const [farmState, setFarmState] = useState('');
  const [farmArea, setFarmArea] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigationSource, setIrrigationSource] = useState('');
  const [savingFarm, setSavingFarm] = useState(false);

  // Add Crop state
  const [addingCropFarmId, setAddingCropFarmId] = useState<number | null>(null);
  const [confirmDeleteFarmId, setConfirmDeleteFarmId] = useState<number | null>(
    null
  );
  const [cropName, setCropName] = useState('');
  const [cropVariety, setCropVariety] = useState('');
  const [cropStage, setCropStage] = useState('');
  const [sowingDate, setSowingDate] = useState('');
  const [savingCrop, setSavingCrop] = useState(false);

  const loadFarms = useCallback(async () => {
    setFarmsLoading(true);
    setFarmsError(null);
    try {
      const data = await fetchMyFarms();
      setFarms(data);
    } catch (err) {
      setFarmsError(
        err instanceof Error ? err.message : 'Unable to load farm records.'
      );
    } finally {
      setFarmsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (farmer) {
      setFullName(farmer.full_name);
      setEmail(farmer.email);
      setPhone(farmer.phone_number ?? '');
      setVillage(farmer.village ?? '');
      setDistrict(farmer.district ?? '');
      setStateName(farmer.state ?? '');
      void loadFarms();
    }
  }, [farmer, loadFarms]);

  if (!farmer) {
    return null;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setProfileSaving(true);
    try {
      const updated = await updateMyProfile({
        full_name: fullName.trim(),
        email: email.trim(),
        phone_number: phone.trim(),
        village: village.trim(),
        district: district.trim(),
        state: stateName.trim(),
      });
      setFarmerProfile(updated);
      setProfileMsg('Profile updated.');
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : 'Failed to update profile.'
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    const areaNum = Number(farmArea);
    if (!farmName.trim() || !farmVillage.trim() || !farmDistrict.trim() || !farmState.trim() || !Number.isFinite(areaNum) || areaNum <= 0) {
      setFarmsError('Please fill farm name, village, district, state, and a positive area.');
      return;
    }
    setFarmsError(null);
    setSavingFarm(true);
    try {
      await createMyFarm({
        farm_name: farmName.trim(),
        village: farmVillage.trim(),
        district: farmDistrict.trim(),
        state: farmState.trim(),
        farm_area: areaNum,
        area_unit: 'acres',
        soil_type: soilType.trim() || undefined,
        irrigation_source: irrigationSource.trim() || undefined,
      });
      setFarmName('');
      setFarmVillage('');
      setFarmDistrict('');
      setFarmState('');
      setFarmArea('');
      setSoilType('');
      setIrrigationSource('');
      setShowAddFarm(false);
      await loadFarms();
    } catch (err) {
      setFarmsError(err instanceof Error ? err.message : 'Failed to create farm.');
    } finally {
      setSavingFarm(false);
    }
  };

  const handleDeleteFarm = async (farmId: number) => {
    setConfirmDeleteFarmId(null);
    await deleteMyFarm(farmId);
    await loadFarms();
  };

  const handleAddCrop = async (e: React.FormEvent, farmId: number) => {
    e.preventDefault();
    if (cropName.trim().length < 2) {
      setFarmsError('Crop name must be at least 2 characters.');
      return;
    }
    setFarmsError(null);
    setSavingCrop(true);
    try {
      await addCropToMyFarm(farmId, {
        crop_name: cropName.trim(),
        variety: cropVariety.trim() || undefined,
        growth_stage: cropStage.trim() || undefined,
        sowing_date: sowingDate || undefined,
      });
      setCropName('');
      setCropVariety('');
      setCropStage('');
      setSowingDate('');
      setAddingCropFarmId(null);
      await loadFarms();
    } catch (err) {
      setFarmsError(err instanceof Error ? err.message : 'Failed to add crop.');
    } finally {
      setSavingCrop(false);
    }
  };

  const handleDeleteCrop = async (cropId: number) => {
    await deleteMyCrop(cropId);
    await loadFarms();
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Button>
        <Badge tone="success">Authenticated Farmer Account</Badge>
      </div>

      {/* Farmer Profile */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2.5">
          <User className="h-5 w-5 text-agri-600" />
          <h2 className="font-display text-lg font-bold text-ink-primary">
            Farmer Profile
          </h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Village
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                District
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                State
              </label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          {profileMsg && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-forest-800">
              <CheckCircle2 className="h-4 w-4 text-agri-600" />
              <span>{profileMsg}</span>
            </p>
          )}
          {profileErr && (
            <p className="flex items-center gap-1.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>{profileErr}</span>
            </p>
          )}

          <Button type="submit" variant="primary" size="sm" isLoading={profileSaving}>
            Save Profile
          </Button>
        </form>
      </Card>

      {/* Farms & Crops */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-ink-primary">
              My Farms &amp; Crops
            </h2>
            <p className="text-xs text-ink-muted">
              Private farm plots and crop records linked to your account.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setShowAddFarm((prev) => !prev)}
          >
            <Plus className="h-4 w-4" />
            <span>{showAddFarm ? 'Cancel' : 'Add Farm'}</span>
          </Button>
        </div>

        {farmsError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{farmsError}</span>
          </div>
        )}

        {showAddFarm && (
          <Card className="space-y-4 border-agri-500/40">
            <h3 className="font-display text-sm font-semibold text-ink-primary">
              New Farm Record
            </h3>
            <form onSubmit={handleCreateFarm} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="Farm name (e.g., North Plot) *"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="any"
                  min="0.1"
                  value={farmArea}
                  onChange={(e) => setFarmArea(e.target.value)}
                  placeholder="Area in acres *"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={farmVillage}
                  onChange={(e) => setFarmVillage(e.target.value)}
                  placeholder="Village *"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={farmDistrict}
                  onChange={(e) => setFarmDistrict(e.target.value)}
                  placeholder="District *"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={farmState}
                  onChange={(e) => setFarmState(e.target.value)}
                  placeholder="State *"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  placeholder="Soil type (optional)"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={irrigationSource}
                  onChange={(e) => setIrrigationSource(e.target.value)}
                  placeholder="Irrigation source (optional)"
                  className="rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm"
                />
              </div>
              <Button type="submit" variant="primary" size="sm" isLoading={savingFarm}>
                Save Farm
              </Button>
            </form>
          </Card>
        )}

        {farmsLoading ? (
          <Card className="py-8 text-center text-xs text-ink-muted">
            Loading your farms...
          </Card>
        ) : farms.length === 0 ? (
          <Card className="py-8 text-center space-y-2 bg-surface-muted/40">
            <Sprout className="mx-auto h-7 w-7 text-agri-600" />
            <p className="text-sm font-semibold text-ink-primary">
              No Farms Added Yet
            </p>
            <p className="text-xs text-ink-muted">
              Add your farm plot to start tracking your crops.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {farms.map((farm) => (
              <Card key={farm.id} className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-ink-primary">
                      {farm.farm_name}
                    </h3>
                    <p className="text-xs text-ink-secondary flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-agri-600" />
                      <span>
                        {farm.village}, {farm.district}, {farm.state}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {farm.farm_area} {farm.area_unit}
                      {farm.soil_type ? ` · Soil: ${farm.soil_type}` : ''}
                      {farm.irrigation_source
                        ? ` · Irrigation: ${farm.irrigation_source}`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${farm.farm_name}`}
                    onClick={() =>
                      setConfirmDeleteFarmId(
                        confirmDeleteFarmId === farm.id ? null : farm.id
                      )
                    }
                    className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {confirmDeleteFarmId === farm.id && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-2">
                    <p className="text-xs font-medium text-red-900">
                      Delete &ldquo;{farm.farm_name}&rdquo; and all its crop records?
                    </p>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDeleteFarmId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className="bg-red-700 hover:bg-red-800"
                        onClick={() => void handleDeleteFarm(farm.id)}
                      >
                        Confirm Delete
                      </Button>
                    </div>
                  </div>
                )}

                {/* Crops on this farm */}
                <div className="space-y-2 border-t border-border-subtle pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-primary">
                      Crops ({farm.crops.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAddingCropFarmId(
                          addingCropFarmId === farm.id ? null : farm.id
                        )
                      }
                      className="text-xs font-semibold text-forest-800 hover:underline cursor-pointer"
                    >
                      {addingCropFarmId === farm.id ? 'Cancel' : '+ Add Crop'}
                    </button>
                  </div>

                  {addingCropFarmId === farm.id && (
                    <form
                      onSubmit={(e) => void handleAddCrop(e, farm.id)}
                      className="rounded-xl bg-surface-muted/70 p-3 space-y-2"
                    >
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={cropName}
                          onChange={(e) => setCropName(e.target.value)}
                          placeholder="Crop name *"
                          className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={cropVariety}
                          onChange={(e) => setCropVariety(e.target.value)}
                          placeholder="Variety (optional)"
                          className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={cropStage}
                          onChange={(e) => setCropStage(e.target.value)}
                          placeholder="Growth stage (optional)"
                          className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="date"
                          value={sowingDate}
                          onChange={(e) => setSowingDate(e.target.value)}
                          aria-label="Sowing date"
                          className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={savingCrop}
                      >
                        Save Crop
                      </Button>
                    </form>
                  )}

                  {farm.crops.length === 0 ? (
                    <p className="text-xs text-ink-muted">No crops recorded yet.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {farm.crops.map((crop) => (
                        <li
                          key={crop.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-surface-muted/50 px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-ink-primary">
                              {crop.crop_name}
                            </span>
                            {crop.variety ? ` (${crop.variety})` : ''}
                            {crop.growth_stage ? ` · ${crop.growth_stage}` : ''}
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${crop.crop_name}`}
                            onClick={() => void handleDeleteCrop(crop.id)}
                            className="text-red-700 hover:text-red-900 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
