import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Globe,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Sprout,
  Trash2,
  User,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FarmerAvatar } from '@/components/ui/FarmerAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { validateCropImage } from '@/data/cropDoctorDemoData';
import {
  addCropToMyFarm,
  createMyFarm,
  deleteMyCrop,
  deleteMyFarm,
  deleteMyProfilePhoto,
  fetchMyFarms,
  updateMyProfile,
  uploadMyProfilePhoto,
} from '@/services/authService';
import {
  reverseResolveLocationName,
  type GeoLocationOption,
} from '@/services/weatherService';
import {
  SUPPORTED_LANGUAGES,
  type FarmRecord,
  type SupportedLanguage,
} from '@/types/auth';
import type { RouteId } from '@/types/navigation';

interface ProfileAndFarmsPageProps {
  onNavigate: (route: RouteId) => void;
}

export function ProfileAndFarmsPage({
  onNavigate,
}: ProfileAndFarmsPageProps) {
  const { farmer, setFarmerProfile } = useAuth();
  const photoInputId = useId();
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Personal info state
  const [fullName, setFullName] = useState(farmer?.full_name ?? '');
  const [phone, setPhone] = useState(farmer?.phone_number ?? '');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(
    farmer?.preferred_language ?? 'en'
  );

  // Location state
  const [village, setVillage] = useState(farmer?.village ?? '');
  const [district, setDistrict] = useState(farmer?.district ?? '');
  const [stateName, setStateName] = useState(farmer?.state ?? '');
  const [country, setCountry] = useState(farmer?.country ?? '');
  const [postalCode, setPostalCode] = useState(farmer?.postal_code ?? '');
  const [latitude, setLatitude] = useState<number | null>(
    farmer?.latitude ?? null
  );
  const [longitude, setLongitude] = useState<number | null>(
    farmer?.longitude ?? null
  );
  const [locationSource, setLocationSource] = useState<
    'manual' | 'detected' | null
  >(farmer?.location_source ?? null);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  // Profile photo state
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [pendingPhotoPreview, setPendingPhotoPreview] = useState<string | null>(
    null
  );
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMsg, setPhotoMsg] = useState<string | null>(null);
  const [photoErr, setPhotoErr] = useState<string | null>(null);

  // Geolocation detection state
  const [isDetectingLoc, setIsDetectingLoc] = useState(false);
  const [detectError, setDetectError] = useState<string | null>(null);
  const [detectedCandidate, setDetectedCandidate] =
    useState<GeoLocationOption | null>(null);

  // Farms & crops state
  const [farms, setFarms] = useState<FarmRecord[]>([]);
  const [farmsLoading, setFarmsLoading] = useState(true);
  const [farmsError, setFarmsError] = useState<string | null>(null);
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [farmName, setFarmName] = useState('');
  const [farmVillage, setFarmVillage] = useState('');
  const [farmDistrict, setFarmDistrict] = useState('');
  const [farmState, setFarmState] = useState('');
  const [farmArea, setFarmArea] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigationSource, setIrrigationSource] = useState('');
  const [savingFarm, setSavingFarm] = useState(false);
  const [confirmDeleteFarmId, setConfirmDeleteFarmId] = useState<number | null>(
    null
  );

  const [addingCropFarmId, setAddingCropFarmId] = useState<number | null>(null);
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
      setPhone(farmer.phone_number ?? '');
      setPreferredLanguage(farmer.preferred_language ?? 'en');
      setVillage(farmer.village ?? '');
      setDistrict(farmer.district ?? '');
      setStateName(farmer.state ?? '');
      setCountry(farmer.country ?? '');
      setPostalCode(farmer.postal_code ?? '');
      setLatitude(farmer.latitude ?? null);
      setLongitude(farmer.longitude ?? null);
      setLocationSource(farmer.location_source ?? null);
      void loadFarms();
    }
  }, [farmer, loadFarms]);

  useEffect(() => {
    if (!pendingPhotoFile) {
      setPendingPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(pendingPhotoFile);
    setPendingPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingPhotoFile]);

  if (!farmer) {
    return null;
  }

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validation = validateCropImage(file);
    if (!validation.valid) {
      setPhotoErr(validation.error);
      return;
    }
    setPhotoErr(null);
    setPhotoMsg(null);
    setPendingPhotoFile(file);
  };

  const handleUploadPhoto = async () => {
    if (!pendingPhotoFile || photoBusy) return;
    setPhotoBusy(true);
    setPhotoErr(null);
    setPhotoMsg(null);
    try {
      const updated = await uploadMyProfilePhoto(pendingPhotoFile);
      setFarmerProfile(updated);
      setPendingPhotoFile(null);
      setPhotoMsg('Profile photo saved.');
    } catch (err) {
      setPhotoErr(
        err instanceof Error ? err.message : 'Unable to upload profile photo.'
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (photoBusy) return;
    setPhotoBusy(true);
    setPhotoErr(null);
    setPhotoMsg(null);
    try {
      const updated = await deleteMyProfilePhoto();
      setFarmerProfile(updated);
      setPendingPhotoFile(null);
      setPhotoMsg('Profile photo removed.');
    } catch (err) {
      setPhotoErr(
        err instanceof Error ? err.message : 'Unable to remove profile photo.'
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleDetectLocation = () => {
    if (!('geolocation' in navigator)) {
      setDetectError(
        'Location detection is not supported by this browser. You can enter your location manually below.'
      );
      return;
    }

    setDetectError(null);
    setDetectedCandidate(null);
    setIsDetectingLoc(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const resolved = await reverseResolveLocationName(
            pos.coords.latitude,
            pos.coords.longitude
          );
          setDetectedCandidate(resolved);
        } catch {
          setDetectedCandidate({
            id: 'gps-fallback',
            name: 'Detected Coordinates',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            region: '',
            country: '',
            reverseGeocoded: false,
          });
        } finally {
          setIsDetectingLoc(false);
        }
      },
      (geoErr) => {
        setIsDetectingLoc(false);
        switch (geoErr.code) {
          case geoErr.PERMISSION_DENIED:
            setDetectError(
              'Location permission was denied. You can allow location access in your browser settings or enter your village, district, and state manually below.'
            );
            break;
          case geoErr.POSITION_UNAVAILABLE:
            setDetectError(
              'Device location is unavailable right now. Please enter your location manually.'
            );
            break;
          case geoErr.TIMEOUT:
            setDetectError(
              'Location detection timed out. Please retry or enter your location manually.'
            );
            break;
          default:
            setDetectError(
              'Unable to detect location. Please enter your location manually.'
            );
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleConfirmDetectedLocation = async (coordinatesOnly: boolean) => {
    if (!detectedCandidate || profileSaving) return;
    setProfileSaving(true);
    setProfileErr(null);
    setProfileMsg(null);

    const parts = detectedCandidate.addressParts;
    const nextVillage = coordinatesOnly ? village : (parts?.village || village);
    const nextDistrict = coordinatesOnly ? district : (parts?.district || district);
    const nextState = coordinatesOnly ? stateName : (parts?.state || stateName);
    const nextCountry = coordinatesOnly ? country : (parts?.country || country);
    const nextPostal = coordinatesOnly ? postalCode : (parts?.postalCode || postalCode);

    try {
      const updated = await updateMyProfile({
        village: nextVillage.trim(),
        district: nextDistrict.trim(),
        state: nextState.trim(),
        country: nextCountry.trim(),
        postal_code: nextPostal.trim(),
        latitude: detectedCandidate.latitude,
        longitude: detectedCandidate.longitude,
        location_source: 'detected',
      });
      setFarmerProfile(updated);
      setDetectedCandidate(null);
      setProfileMsg('Confirmed detected location saved to your profile.');
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : 'Failed to save detected location.'
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setProfileErr('Full name must be at least 2 characters.');
      return;
    }
    setProfileMsg(null);
    setProfileErr(null);
    setProfileSaving(true);
    try {
      const updated = await updateMyProfile({
        full_name: fullName.trim(),
        phone_number: phone.trim(),
        preferred_language: preferredLanguage,
        village: village.trim(),
        district: district.trim(),
        state: stateName.trim(),
        country: country.trim(),
        postal_code: postalCode.trim(),
        location_source: 'manual',
      });
      setFarmerProfile(updated);
      setProfileMsg('Profile and manual location saved.');
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : 'Failed to update profile.'
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleClearCoordinates = async () => {
    if (profileSaving) return;
    setProfileSaving(true);
    setProfileErr(null);
    setProfileMsg(null);
    try {
      const updated = await updateMyProfile({
        latitude: null,
        longitude: null,
        location_source: 'manual',
      });
      setFarmerProfile(updated);
      setProfileMsg('Saved GPS coordinates cleared.');
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : 'Failed to clear coordinates.'
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleResetProfileEdits = () => {
    setFullName(farmer.full_name);
    setPhone(farmer.phone_number ?? '');
    setPreferredLanguage(farmer.preferred_language ?? 'en');
    setVillage(farmer.village ?? '');
    setDistrict(farmer.district ?? '');
    setStateName(farmer.state ?? '');
    setCountry(farmer.country ?? '');
    setPostalCode(farmer.postal_code ?? '');
    setDetectedCandidate(null);
    setDetectError(null);
    setProfileErr(null);
    setProfileMsg(null);
  };

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    const areaNum = Number(farmArea);
    if (
      !farmName.trim() ||
      !farmVillage.trim() ||
      !farmDistrict.trim() ||
      !farmState.trim() ||
      !Number.isFinite(areaNum) ||
      areaNum <= 0
    ) {
      setFarmsError(
        'Please fill farm name, village, district, state, and a positive area.'
      );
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

      {/* Profile Photo & Identity */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <FarmerAvatar
            fullName={farmer.full_name}
            photoUrl={pendingPhotoPreview ?? farmer.profile_photo_url}
            size="lg"
          />

          <div className="flex-1 space-y-2">
            <div>
              <h2 className="font-display text-lg font-bold text-ink-primary">
                {farmer.full_name}
              </h2>
              <p className="text-xs text-ink-muted">
                JPG, JPEG, PNG, or WEBP · Max 5 MB · Stored privately on backend
              </p>
            </div>

            <input
              id={photoInputId}
              ref={photoInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handlePhotoFileChange}
              className="sr-only"
            />

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={photoBusy}
                onClick={() => photoInputRef.current?.click()}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>
                  {farmer.profile_photo_url ? 'Change Photo' : 'Upload Photo'}
                </span>
              </Button>

              {pendingPhotoFile && (
                <>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={photoBusy}
                    onClick={() => void handleUploadPhoto()}
                  >
                    Save Photo
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={photoBusy}
                    onClick={() => setPendingPhotoFile(null)}
                  >
                    Cancel
                  </Button>
                </>
              )}

              {farmer.profile_photo_url && !pendingPhotoFile && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  isLoading={photoBusy}
                  onClick={() => void handleRemovePhoto()}
                  className="text-red-700 hover:bg-red-50 hover:text-red-800"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Photo</span>
                </Button>
              )}
            </div>

            {photoMsg && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-forest-800">
                <CheckCircle2 className="h-3.5 w-3.5 text-agri-600" />
                <span>{photoMsg}</span>
              </p>
            )}
            {photoErr && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-red-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{photoErr}</span>
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Personal Details & Location Settings */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card className="space-y-4">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-agri-600" />
            <h2 className="font-display text-lg font-bold text-ink-primary">
              Personal Details
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Email <span className="text-ink-muted font-normal">(Sign-in ID)</span>
              </label>
              <input
                type="email"
                value={farmer.email}
                readOnly
                disabled
                className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-sm text-ink-muted cursor-not-allowed"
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
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Preferred Language
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                <select
                  value={preferredLanguage}
                  onChange={(e) =>
                    setPreferredLanguage(e.target.value as SupportedLanguage)
                  }
                  className="w-full rounded-xl border border-border-subtle bg-warm-white pl-8 pr-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </Card>

        {/* Dedicated Location Section */}
        <Card className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-agri-600" />
                <h2 className="font-display text-lg font-bold text-ink-primary">
                  Farm &amp; Profile Location
                </h2>
                {locationSource && (
                  <Badge tone="neutral" className="capitalize">
                    {locationSource}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-ink-secondary max-w-2xl leading-relaxed">
                Your location is used only when you choose to share or enter it—to
                pre-fill local weather and regional crop context. We never track your
                movement continuously.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isDetectingLoc}
              onClick={handleDetectLocation}
              className="shrink-0"
            >
              {latitude !== null ? (
                <RefreshCw className="h-3.5 w-3.5" />
              ) : (
                <Navigation className="h-3.5 w-3.5" />
              )}
              <span>
                {latitude !== null ? 'Refresh Location' : 'Detect My Location'}
              </span>
            </Button>
          </div>

          {detectError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
              <span>{detectError}</span>
            </div>
          )}

          {/* Confirmation Card for Detected Location */}
          {detectedCandidate && (
            <div className="rounded-xl border border-agri-500/40 bg-agri-50/70 p-4 space-y-3">
              <div className="space-y-1">
                <p className="font-display text-sm font-semibold text-forest-950">
                  Confirm Detected Location
                </p>
                {detectedCandidate.reverseGeocoded &&
                detectedCandidate.addressParts ? (
                  <p className="text-xs text-forest-900">
                    Detected:{' '}
                    <strong>
                      {[
                        detectedCandidate.addressParts.village,
                        detectedCandidate.addressParts.district,
                        detectedCandidate.addressParts.state,
                        detectedCandidate.addressParts.country,
                        detectedCandidate.addressParts.postalCode,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </strong>{' '}
                    ({detectedCandidate.latitude.toFixed(4)}°,{' '}
                    {detectedCandidate.longitude.toFixed(4)}°)
                  </p>
                ) : (
                  <p className="text-xs text-amber-900">
                    Coordinates detected ({detectedCandidate.latitude.toFixed(4)}°,{' '}
                    {detectedCandidate.longitude.toFixed(4)}°), but reverse-geocoding
                    could not resolve a place name. You can save coordinates only or
                    discard and type your address manually.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {detectedCandidate.reverseGeocoded ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={profileSaving}
                    onClick={() => void handleConfirmDetectedLocation(false)}
                  >
                    Confirm &amp; Save Location
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={profileSaving}
                    onClick={() => void handleConfirmDetectedLocation(true)}
                  >
                    Save Coordinates Only
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={profileSaving}
                  onClick={() => setDetectedCandidate(null)}
                >
                  Discard
                </Button>
              </div>
            </div>
          )}

          {/* Manual Location Inputs */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Village / Locality
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g., Bilkisganj"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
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
                placeholder="e.g., Sehore"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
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
                placeholder="e.g., Madhya Pradesh"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g., India"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-primary">
                Postal Code
              </label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="e.g., 466001"
                className="w-full rounded-xl border border-border-subtle bg-warm-white px-3 py-2 text-sm text-ink-primary focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>
          </div>

          {latitude !== null && longitude !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-muted/60 px-3.5 py-2 text-xs text-ink-secondary border border-border-subtle">
              <span>
                Saved coordinates: {latitude.toFixed(4)}°, {longitude.toFixed(4)}°
              </span>
              <button
                type="button"
                onClick={() => void handleClearCoordinates()}
                className="text-red-700 hover:underline cursor-pointer"
              >
                Clear Coordinates
              </button>
            </div>
          )}

          {profileMsg && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-forest-800">
              <CheckCircle2 className="h-4 w-4 text-agri-600" />
              <span>{profileMsg}</span>
            </p>
          )}
          {profileErr && (
            <p role="alert" className="flex items-center gap-1.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{profileErr}</span>
            </p>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button type="submit" variant="primary" size="sm" isLoading={profileSaving}>
              Save Profile &amp; Location
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={profileSaving}
              onClick={handleResetProfileEdits}
            >
              Cancel Changes
            </Button>
          </div>
        </Card>
      </form>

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
