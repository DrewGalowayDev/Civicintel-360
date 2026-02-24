import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateReport, useCounties } from '../../hooks/useApi';
import { useAuthStore } from '../../stores/authStore';
import { REPORT_CATEGORIES, PRIORITY_LEVELS } from '../../lib/constants';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import {
  ArrowLeft, ArrowRight, MapPin, Upload, X, Shield, Send, CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const reportSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  category: z.string().min(1, 'Please select a category'),
  priority: z.string().min(1, 'Select priority'),
  county_id: z.string().min(1, 'Select a county'),
  location_name: z.string().min(2, 'Enter a location name'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(5000),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  is_anonymous: z.boolean().optional(),
});

export default function SubmitReport() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { data: countiesRes } = useCounties();
  const createReport = useCreateReport();
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [referenceCode, setReferenceCode] = useState('');

  const counties = countiesRes?.data || [];

  const { register, handleSubmit, watch, formState: { errors }, trigger } = useForm({
    resolver: zodResolver(reportSchema),
    defaultValues: { is_anonymous: false, priority: 'medium' },
  });

  const watched = watch();

  const handleFileAdd = (e) => {
    const newFiles = Array.from(e.target.files).slice(0, 5 - files.length);
    setFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const nextStep = async () => {
    const fieldsPerStep = {
      1: ['category', 'priority'],
      2: ['county_id', 'location_name'],
      3: ['title', 'description'],
    };
    const valid = await trigger(fieldsPerStep[step]);
    if (valid) setStep(prev => prev + 1);
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, val]) => {
        if (val !== undefined && val !== '') formData.append(key, val);
      });
      files.forEach(f => formData.append('files', f));

      const res = await createReport.mutateAsync(formData);
      setReferenceCode(res.data?.reference_code || 'N/A');
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    }
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <div className="w-20 h-20 rounded-full bg-primary-500/20 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-primary-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Report Submitted!</h2>
        <p className="text-gray-400 mb-4">Your report has been received and is being processed.</p>
        <div className="glass-card p-4 rounded-xl mb-6">
          <p className="text-sm text-gray-400">Reference Code</p>
          <p className="text-xl font-mono font-bold text-primary-400">{referenceCode}</p>
          <p className="text-xs text-gray-500 mt-1">Save this code to track your report</p>
        </div>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => navigate('/my-reports')}>View My Reports</Button>
          <Button variant="secondary" onClick={() => { setSubmitted(false); setStep(1); setFiles([]); }}>
            Submit Another
          </Button>
        </div>
      </div>
    );
  }

  const stepLabels = ['Category', 'Location', 'Details', 'Evidence', 'Review'];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Submit a Report</h1>
        <p className="text-gray-400 text-sm mt-1">Help improve governance by reporting civic issues</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-1">
        {stepLabels.map((label, i) => (
          <div key={label} className="flex-1 flex items-center gap-1">
            <div className={`h-1.5 flex-1 rounded-full transition-colors ${
              i + 1 <= step ? 'bg-primary-500' : 'bg-dark-600'
            }`} />
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500">Step {step} of 5: {stepLabels[step - 1]}</p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="min-h-[320px] flex flex-col">
          <div className="flex-1 p-6">
            {/* Step 1: Category */}
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4">What type of issue?</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {REPORT_CATEGORIES.map(cat => (
                    <label key={cat.value}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border cursor-pointer transition-all ${
                        watched.category === cat.value
                          ? 'border-primary-500 bg-primary-500/10' : 'border-dark-600 bg-dark-700/50 hover:border-dark-500'
                      }`}>
                      <input type="radio" value={cat.value} {...register('category')} className="sr-only" />
                      <span className="text-2xl">{cat.icon}</span>
                      <span className="text-xs text-center text-gray-300">{cat.label}</span>
                    </label>
                  ))}
                </div>
                {errors.category && <p className="text-secondary-400 text-xs">{errors.category.message}</p>}

                <Select label="Priority Level" {...register('priority')} error={errors.priority?.message}
                  options={PRIORITY_LEVELS.map(p => ({ value: p.value, label: p.label }))} />
              </div>
            )}

            {/* Step 2: Location */}
            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4">Where is this happening?</h3>
                <Select label="County *" {...register('county_id')} error={errors.county_id?.message}
                  options={counties.map(c => ({ value: String(c.id), label: c.name }))} placeholder="Select county" />
                <Input label="Location Name *" placeholder="e.g. Westlands, Kimathi Street" {...register('location_name')}
                  error={errors.location_name?.message} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Latitude" placeholder="-1.2921" {...register('latitude')} />
                  <Input label="Longitude" placeholder="36.8219" {...register('longitude')} />
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 bg-dark-700/50 p-3 rounded-lg">
                  <MapPin size={14} /> Tip: You can get coordinates from Google Maps
                </div>
              </div>
            )}

            {/* Step 3: Details */}
            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4">Describe the issue</h3>
                <Input label="Title *" placeholder="Brief descriptive title" {...register('title')} error={errors.title?.message} />
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description *</label>
                  <textarea {...register('description')} rows={6} placeholder="Provide detailed information about the issue..."
                    className="input w-full resize-none" />
                  {errors.description && <p className="text-secondary-400 text-xs mt-1">{errors.description.message}</p>}
                </div>
              </div>
            )}

            {/* Step 4: Evidence */}
            {step === 4 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4">Attach Evidence (Optional)</h3>
                <div className="border-2 border-dashed border-dark-500 rounded-xl p-8 text-center hover:border-primary-500/50 transition-colors">
                  <Upload size={32} className="mx-auto text-gray-500 mb-3" />
                  <p className="text-sm text-gray-400 mb-2">Drag & drop or click to upload</p>
                  <p className="text-xs text-gray-600">Images & documents, max 10MB each, up to 5</p>
                  <input type="file" multiple accept="image/*,.pdf,.doc,.docx" onChange={handleFileAdd}
                    className="absolute inset-0 opacity-0 cursor-pointer" style={{ position: 'relative' }} />
                </div>
                {files.length > 0 && (
                  <div className="space-y-2">
                    {files.map((f, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-dark-700/50 rounded-lg text-sm">
                        <span className="text-gray-300 truncate">{f.name}</span>
                        <button type="button" onClick={() => removeFile(i)} className="text-gray-500 hover:text-secondary-400">
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {!isAuthenticated && (
                  <label className="flex items-center gap-3 p-4 bg-dark-700/50 rounded-xl cursor-pointer">
                    <input type="checkbox" {...register('is_anonymous')} className="rounded" />
                    <div>
                      <div className="flex items-center gap-2 text-sm text-white">
                        <Shield size={16} className="text-primary-400" /> Submit Anonymously
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">Your identity will be protected</p>
                    </div>
                  </label>
                )}
              </div>
            )}

            {/* Step 5: Review */}
            {step === 5 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white mb-4">Review & Submit</h3>
                <div className="space-y-3 text-sm">
                  {[
                    ['Category', REPORT_CATEGORIES.find(c => c.value === watched.category)?.label],
                    ['Priority', watched.priority],
                    ['County', counties.find(c => String(c.id) === watched.county_id)?.name],
                    ['Location', watched.location_name],
                    ['Title', watched.title],
                    ['Evidence', `${files.length} file(s)`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between p-3 bg-dark-700/50 rounded-lg">
                      <span className="text-gray-400">{label}</span>
                      <span className="text-white font-medium">{value || '—'}</span>
                    </div>
                  ))}
                  <div className="p-3 bg-dark-700/50 rounded-lg">
                    <span className="text-gray-400 text-xs">Description</span>
                    <p className="text-white text-sm mt-1 line-clamp-3">{watched.description}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center border-t border-dark-700 p-4">
            <Button type="button" variant="ghost" onClick={() => setStep(s => s - 1)} disabled={step === 1}>
              <ArrowLeft size={16} /> Back
            </Button>
            {step < 5 ? (
              <Button type="button" onClick={nextStep}>
                Next <ArrowRight size={16} />
              </Button>
            ) : (
              <Button type="submit" loading={createReport.isPending}>
                <Send size={16} /> Submit Report
              </Button>
            )}
          </div>
        </Card>
      </form>
    </div>
  );
}
