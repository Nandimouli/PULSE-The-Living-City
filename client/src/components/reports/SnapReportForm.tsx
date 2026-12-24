import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Compass,
  Loader2,
  MapPin,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNeighborhoods } from '../../hooks/useNeighborhoods';
import { createCivicReport } from '../../services/reportService';
import type { IssueCategory } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';
import { PulseButton } from '../common/PulseButton';
import { AIReportAssistant } from './AIReportAssistant';

interface SnapReportFormProps {
  onSuccess?: (trackingCode: string) => void;
  onCancel?: () => void;
  onRequireAuth?: () => void;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function SnapReportForm({ onSuccess, onCancel, onRequireAuth }: SnapReportFormProps) {
  const { user, isConfigured } = useAuth();
  const { neighborhoods } = useNeighborhoods();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('lighting');
  const [description, setDescription] = useState('');
  const [neighborhoodSlug, setNeighborhoodSlug] = useState('rk-beach');
  const [latitude, setLatitude] = useState<string>('17.7143');
  const [longitude, setLongitude] = useState<string>('83.3237');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const handleNeighborhoodChange = (slug: string) => {
    setNeighborhoodSlug(slug);
    const area = neighborhoods.find((n) => n.id === slug);
    if (area) {
      setLatitude(area.lat.toFixed(4));
      setLongitude(area.lng.toFixed(4));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPEG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image exceeds the 5 MB size limit.');
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleRemovePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS is not supported in this browser. Use manual coordinates below.');
      return;
    }
    setGpsLoading(true);
    setGpsStatus('Detecting high-accuracy GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLatitude(lat.toFixed(6));
        setLongitude(lng.toFixed(6));
        setGpsAccuracy(Math.round(pos.coords.accuracy));

        // Match nearest pilot neighborhood
        let nearest = neighborhoods[0];
        let minDist = Number.POSITIVE_INFINITY;
        for (const area of neighborhoods) {
          const d = Math.hypot(area.lat - lat, area.lng - lng);
          if (d < minDist) {
            minDist = d;
            nearest = area;
          }
        }
        if (nearest) setNeighborhoodSlug(nearest.id);

        setGpsStatus(
          `GPS locked (${lat.toFixed(5)}, ${lng.toFixed(5)} · ±${Math.round(pos.coords.accuracy)}m)`
        );
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        setGpsAccuracy(null);
        setGpsStatus(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Allow GPS in browser settings or enter coordinates manually.'
            : 'Unable to acquire GPS signal. Enter coordinates or pick a corridor manually.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    if (!navigator.permissions?.query) return;
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((status) => {
        if (status.state === 'granted') {
          handleUseGps();
        }
      })
      .catch(() => {
        // Ignore browsers without permissions query support
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!user) {
      setError('Please sign in first to submit a civic report.');
      return;
    }

    if (title.trim().length < 5) {
      setError('Report title must be at least 5 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('latitude', latitude);
      formData.append('longitude', longitude);
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      const res = await createCivicReport(formData);
      setTrackingCode(res.report.report_code);
      onSuccess?.(res.report.report_code);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to submit report. Your entered details have been preserved.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (trackingCode) {
    return (
      <div className="rounded-2xl bg-[#10B981]/10 border border-[#10B981]/30 p-6 text-center space-y-3">
        <CheckCircle2 className="w-11 h-11 text-[#10B981] mx-auto" aria-hidden="true" />
        <h4 className="font-display text-xl font-bold text-[#F8FAFC]">Report Submitted</h4>
        <p className="text-sm text-[#94A3B8]">
          Your report is saved with status <strong className="text-[#F8FAFC]">Submitted</strong> and
          remains private until approved by a moderator.
        </p>
        <div className="inline-block px-4 py-2 rounded-xl bg-[#060913] border border-[#00F0FF]/40 font-mono-telemetry text-sm text-[#00F0FF]">
          {trackingCode}
        </div>
        <div className="pt-2 flex justify-center gap-3">
          <PulseButton variant="primary" size="sm" onClick={onCancel}>
            Done
          </PulseButton>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!user && (
        <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 p-3 flex items-center justify-between gap-3 text-xs">
          <span className="text-[#F8FAFC]">
            {isConfigured
              ? 'Sign in to submit live reports to PostgreSQL.'
              : 'Supabase Auth & backend are not configured in .env yet.'}
          </span>
          {onRequireAuth && (
            <button
              type="button"
              onClick={onRequireAuth}
              className="font-mono-telemetry text-[#00F0FF] hover:underline shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-[#FF4D6D]/15 border border-[#FF4D6D]/40 p-3 flex items-start gap-2 text-xs text-[#F8FAFC]"
        >
          <AlertCircle className="w-4 h-4 text-[#FF4D6D] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="snap-title" className="block text-xs font-medium text-[#94A3B8] mb-1">
          Report Title *
        </label>
        <input
          id="snap-title"
          type="text"
          required
          maxLength={160}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Streetlight outage near RK Beach walkway"
          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#00F0FF] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="snap-category" className="block text-xs font-medium text-[#94A3B8] mb-1">
            Issue Category *
          </label>
          <select
            id="snap-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as IssueCategory)}
            className="w-full rounded-xl bg-[#0D1326] border border-white/15 px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00F0FF] focus:outline-none"
          >
            {(Object.keys(ISSUE_CATEGORY_META) as IssueCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {ISSUE_CATEGORY_META[cat].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="snap-area" className="block text-xs font-medium text-[#94A3B8] mb-1">
            Pilot Neighborhood
          </label>
          <select
            id="snap-area"
            value={neighborhoodSlug}
            onChange={(e) => handleNeighborhoodChange(e.target.value)}
            className="w-full rounded-xl bg-[#0D1326] border border-white/15 px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00F0FF] focus:outline-none"
          >
            {neighborhoods.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="snap-desc" className="block text-xs font-medium text-[#94A3B8] mb-1">
          Description *
        </label>
        <textarea
          id="snap-desc"
          required
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the civic issue clearly so moderators can verify it..."
          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#00F0FF] focus:outline-none"
        />
      </div>

      <AIReportAssistant
        title={title}
        description={description}
        category={category}
        latitude={Number(latitude) || 17.7143}
        longitude={Number(longitude) || 83.3237}
        onApplyCategory={(cat) => setCategory(cat)}
        onApplyText={(nextTitle, nextDesc) => {
          setTitle(nextTitle);
          if (nextDesc) setDescription(nextDesc);
        }}
      />

      {/* Location: GPS + Manual Fallback */}
      <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F8FAFC]">
            <MapPin className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
            Location Coordinates
          </span>
          <button
            type="button"
            disabled={gpsLoading}
            onClick={handleUseGps}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-xs font-medium text-[#00F0FF] hover:bg-[#00F0FF]/25 disabled:opacity-60 cursor-pointer"
          >
            {gpsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{gpsLoading ? 'Locating...' : 'Detect My GPS'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="snap-lat" className="block text-[11px] font-mono-telemetry text-[#94A3B8]">
              Latitude
            </label>
            <input
              id="snap-lat"
              type="number"
              step="any"
              required
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="mt-1 w-full rounded-lg bg-[#060913] border border-white/15 px-2.5 py-1.5 font-mono-telemetry text-xs text-[#F8FAFC] focus:border-[#00F0FF] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="snap-lng" className="block text-[11px] font-mono-telemetry text-[#94A3B8]">
              Longitude
            </label>
            <input
              id="snap-lng"
              type="number"
              step="any"
              required
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="mt-1 w-full rounded-lg bg-[#060913] border border-white/15 px-2.5 py-1.5 font-mono-telemetry text-xs text-[#F8FAFC] focus:border-[#00F0FF] focus:outline-none"
            />
          </div>
        </div>

        {gpsStatus && (
          <p
            className={`text-[11px] font-mono-telemetry ${
              gpsAccuracy !== null ? 'text-[#10B981]' : 'text-[#94A3B8]'
            }`}
          >
            {gpsStatus}
          </p>
        )}
      </div>

      {/* Photo Upload + Preview */}
      <div className="rounded-xl border border-dashed border-white/20 bg-white/[0.02] p-3.5">
        {photoPreview ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={photoPreview}
                alt="Selected issue evidence preview"
                className="w-16 h-16 rounded-lg object-cover border border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#F8FAFC] truncate">{photoFile?.name}</p>
                <p className="text-[11px] text-[#94A3B8]">
                  {photoFile ? `${(photoFile.size / 1024).toFixed(0)} KB` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemovePhoto}
              aria-label="Remove selected photo"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FF4D6D]/15 text-xs text-[#FF4D6D] hover:bg-[#FF4D6D]/25 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        ) : (
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div className="flex items-center gap-3">
              <Camera className="w-5 h-5 text-[#8B5CF6]" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-[#F8FAFC]">Upload Photo Evidence</p>
                <p className="text-[11px] text-[#94A3B8]">JPEG, PNG or WebP · Max 5 MB</p>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/15 text-xs text-[#F8FAFC]">
              Choose File
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={handlePhotoChange}
              className="sr-only"
            />
          </label>
        )}
      </div>

      <div className="pt-2 flex items-center justify-end gap-3">
        {onCancel && (
          <PulseButton type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </PulseButton>
        )}
        <PulseButton type="submit" variant="primary" size="sm" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Submitting...</span>
            </>
          ) : (
            <span>Submit Report</span>
          )}
        </PulseButton>
      </div>
    </form>
  );
}
