import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, ChevronRight, ChevronLeft, Calendar, Upload, MapPin, 
  User as UserIcon, FileText, X as XIcon, AlertCircle, 
  Briefcase, Image, Edit2, Loader2, Mail, Phone, ChevronDown, Clock
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useServices } from '../../hooks/useServices';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';
import { bookingAPI } from '../../services/api';
import { isValidAustralianPhone, normalizeAustralianPhone } from '../../utils/phoneValidation';
import { telHref, useSiteSettings } from '../../hooks/useSiteContent';

const steps = [
  { id: 'service', title: 'Service', icon: Briefcase },
  { id: 'details', title: 'Details', icon: FileText },
  { id: 'schedule', title: 'Schedule', icon: Calendar },
  { id: 'contact', title: 'Contact', icon: UserIcon },
  { id: 'review', title: 'Review', icon: Check },
];

// Animation variants for step transitions
const stepVariants = {
  initial: (direction) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0,
    position: 'absolute',
    width: '100%'
  }),
  animate: {
    x: 0,
    opacity: 1,
    position: 'relative',
    transition: {
      x: { type: "spring", stiffness: 300, damping: 30 },
      opacity: { duration: 0.2 }
    }
  },
  exit: (direction) => ({
    x: direction > 0 ? -50 : 50,
    opacity: 0,
    position: 'absolute',
    width: '100%',
    transition: {
      x: { type: "spring", stiffness: 300, damping: 30 },
      opacity: { duration: 0.2 }
    }
  })
};

// Review card component for the final review step
function ReviewCard({ title, onEdit, icon: Icon, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-4 py-5 first:pt-0 last:pb-0"
    >
      {Icon && (
        <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
          <Icon className="h-4 w-4" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h3>
          <button
            type="button"
            onClick={onEdit}
            className="flex items-center gap-1 text-xs font-semibold text-accent hover:text-yellow-700 transition-colors"
          >
            <Edit2 className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>
        {children}
      </div>
    </motion.div>
  );
}

const jobSizes = [
  { value: 'small', label: 'Small', hint: 'Under 10m²' },
  { value: 'medium', label: 'Medium', hint: '10–30m²' },
  { value: 'large', label: 'Large', hint: 'Over 30m²' },
];

const timeSlots = [
  { value: 'morning', label: 'Morning', hint: '8am – 12pm' },
  { value: 'afternoon', label: 'Afternoon', hint: '12pm – 4pm' },
  { value: 'flexible', label: 'Flexible', hint: 'Any time suits' },
];

const assurances = [
  'Free inspection and quote',
  '1-year workmanship warranty',
  'Licensed, insured local team',
];

const inputClass = 'w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-slate-900 placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition';
const labelClass = 'block text-sm font-medium text-slate-700 mb-1.5';

function formatDate(value) {
  if (!value) return '';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-AU', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });
}

function BookingSummary({ rows }) {
  return (
    <dl className="divide-y divide-slate-100">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-4 py-2.5 text-sm">
          <dt className="text-slate-500">{row.label}</dt>
          <dd className={cn('text-right font-medium', row.value ? 'text-slate-900' : 'text-slate-300')}>
            {row.value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function FieldError({ error }) {
  if (!error) return null;
  return <p className="text-red-600 text-xs mt-1.5">{error.message}</p>;
}

export function BookingForm({ onSubmitted }) {
  const services = useServices();
  const { phone } = useSiteSettings();
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const { register, handleSubmit, watch, setValue, trigger, formState: { errors } } = useForm({
    mode: 'onChange',
    defaultValues: {
      serviceId: searchParams.get('service') || '',
      jobSize: 'medium',
      suburb: '',
      postcode: '',
      description: '',
      date: '',
      timeSlot: '',
      name: user?.name || '',
      email: user?.email || '',
      phone: '',
      files: null
    }
  });

  const selectedService = watch('serviceId');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  // Auto-fill name and email from authenticated user
  useEffect(() => {
    if (user) {
      if (user.name) setValue('name', user.name, { shouldValidate: false });
      if (user.email) setValue('email', user.email, { shouldValidate: false });
    }
  }, [user, setValue]);

  // Sync uploadedFiles with react-hook-form
  useEffect(() => {
    setValue('files', uploadedFiles, { shouldValidate: true });
  }, [uploadedFiles, setValue]);

  useEffect(() => {
    if (uploadedFiles.length === 0) {
      setPreviews([]);
      return;
    }
    const newPreviews = uploadedFiles.map(file => ({
      file,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    }));
    setPreviews(newPreviews);
    return () => newPreviews.forEach(p => p.url && URL.revokeObjectURL(p.url));
  }, [uploadedFiles]);

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      const MAX_FILE_SIZE = 10 * 1024 * 1024;
      const invalidFiles = newFiles.filter(file => file.size > MAX_FILE_SIZE);
      
      if (invalidFiles.length > 0) {
        setSubmitError(`Some files exceed 10MB: ${invalidFiles.map(f => f.name).join(', ')}`);
        e.target.value = '';
        return;
      }
      
      setUploadedFiles(prev => {
        const combined = [...prev, ...newFiles];
        const MAX_TOTAL_SIZE = 50 * 1024 * 1024;
        const totalSize = combined.reduce((sum, file) => sum + file.size, 0);
        
        if (totalSize > MAX_TOTAL_SIZE) {
          setSubmitError('Total size exceeds 50MB limit.');
          e.target.value = '';
          return prev;
        }
        
        if (combined.length > 5) {
          setSubmitError('Maximum 5 files allowed.');
          e.target.value = '';
          return prev.slice(0, 5);
        }
        return combined;
      });
    }
    e.target.value = '';
  };

  const removeFile = (indexToRemove) => {
    setUploadedFiles(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const nextStep = async () => {
    const fieldsToValidate = {
      0: ['serviceId'],
      1: ['suburb', 'postcode'],
      2: ['date', 'timeSlot'],
      3: ['name', 'email', 'phone'],
      4: []
    };

    const fields = fieldsToValidate[currentStep] || [];
    const isValid = await trigger(fields);
    
    if (!isValid) {
      setSubmitError('Please complete all required fields.');
      // Don't scroll to top immediately on mobile to keep context, maybe shake animation?
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (currentStep < steps.length - 1) {
      setDirection(1);
      setCurrentStep(prev => prev + 1);
      setSubmitError(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(prev => prev - 1);
      setSubmitError(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (currentStep === steps.length - 1) {
      handleSubmit(onSubmit)();
    } else {
      nextStep();
    }
  };

  const onSubmit = async (data) => {
    if (!isAuthenticated) {
      setSubmitError('Please sign in to create a booking.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const formData = new FormData();
      formData.append('serviceId', data.serviceId);
      formData.append('jobSize', data.jobSize);
      formData.append('suburb', data.suburb);
      formData.append('postcode', data.postcode);
      if (data.description) formData.append('description', data.description);
      formData.append('date', data.date);
      formData.append('timeSlot', data.timeSlot);
      const normalizedPhone = normalizeAustralianPhone(data.phone).replace(/\s/g, '');
      formData.append('phone', normalizedPhone);

      if (data.files && Array.isArray(data.files)) {
        data.files.forEach((file) => formData.append('files', file));
      }

      const response = await bookingAPI.createBooking(formData);

      if (response.success && response.data) {
        setBookingRef(response.data.bookingRef || `TR-${Math.floor(Math.random() * 10000)}`);
        setIsSubmitted(true);
        onSubmitted?.(true);
        window.scrollTo(0, 0);
      } else {
        throw new Error(response.error?.message || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Booking error:', error);
      setSubmitError(error.message || 'Failed to create booking.');
      window.scrollTo(0, 0);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto text-center py-12 px-6"
      >
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
          <Check className="h-12 w-12 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Booking Submitted!</h2>
        <p className="text-lg text-slate-600 mb-8 max-w-md mx-auto">
          Thanks for choosing Foskong Tiling and Construction. Your booking ref is <span className="font-bold text-slate-900">{bookingRef}</span>.
        </p>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-md mx-auto mb-8 text-left">
           <h3 className="font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-100">Next Steps</h3>
           <ul className="space-y-4">
             <li className="flex gap-3">
               <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
               <p className="text-sm text-slate-600">Our team will review your details within 24 hours.</p>
             </li>
             <li className="flex gap-3">
               <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
               <p className="text-sm text-slate-600">We'll email a confirmation to {watch('email')}.</p>
             </li>
             <li className="flex gap-3">
               <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
               <p className="text-sm text-slate-600">We'll call to discuss the quote and finalize time.</p>
             </li>
           </ul>
        </div>
        <Button onClick={() => navigate('/')} className="bg-primary text-white hover:bg-slate-800">Return Home</Button>
      </motion.div>
    );
  }

  const [jobSize, suburb, postcode, date, timeSlot] = watch(['jobSize', 'suburb', 'postcode', 'date', 'timeSlot']);
  const selectedServiceData = services.find(s => s.id === selectedService);
  const summaryRows = [
    { label: 'Service', value: selectedServiceData?.title },
    { label: 'Size', value: jobSizes.find(s => s.value === jobSize)?.label },
    { label: 'Location', value: [suburb, postcode].filter(Boolean).join(' ') },
    { label: 'Date', value: formatDate(date) },
    { label: 'Time', value: timeSlots.find(t => t.value === timeSlot)?.label },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <ol className="flex items-center mb-3 md:mb-8">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <li key={step.id} className={cn('flex items-center', index < steps.length - 1 && 'flex-1')}>
              <button
                type="button"
                onClick={() => index < currentStep && setCurrentStep(index)}
                disabled={!isCompleted}
                aria-current={isActive ? 'step' : undefined}
                className="flex items-center gap-2.5 shrink-0 disabled:cursor-default group"
              >
                <span className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors',
                  isActive ? 'bg-accent border-accent text-white shadow-md shadow-accent/30' :
                  isCompleted ? 'bg-primary border-slate-900 text-white group-hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-400'
                )}>
                  {isCompleted ? <Check className="h-4 w-4" /> : index + 1}
                </span>
                <span className={cn(
                  'hidden md:inline text-sm font-medium',
                  isActive ? 'text-slate-900' : isCompleted ? 'text-slate-600 group-hover:text-slate-900' : 'text-slate-400'
                )}>
                  {step.title}
                </span>
              </button>
              {index < steps.length - 1 && (
                <span className={cn('flex-1 h-0.5 mx-2 md:mx-4 rounded-full', isCompleted ? 'bg-primary' : 'bg-slate-200')} />
              )}
            </li>
          );
        })}
      </ol>
      <p className="md:hidden text-sm text-slate-500 mb-6">
        Step {currentStep + 1} of {steps.length} · <span className="font-semibold text-slate-900">{steps[currentStep].title}</span>
      </p>

      <div className="lg:hidden mb-4 bg-white rounded-2xl border border-slate-200">
        <button
          type="button"
          onClick={() => setIsSummaryOpen(open => !open)}
          aria-expanded={isSummaryOpen}
          className="w-full flex items-center justify-between gap-3 px-5 py-4 text-sm"
        >
          <span className="min-w-0 truncate text-slate-500">
            Your booking
            <span className="ml-2 font-semibold text-slate-900">{selectedServiceData?.title || 'No service selected'}</span>
          </span>
          <ChevronDown className={cn('h-4 w-4 text-slate-400 shrink-0 transition-transform', isSummaryOpen && 'rotate-180')} />
        </button>
        {isSummaryOpen && (
          <div className="px-5 pb-2 border-t border-slate-100">
            <BookingSummary rows={summaryRows} />
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-8 items-start">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <form onSubmit={handleFormSubmit} className="relative">
            <div className="p-6 md:p-8 min-h-[420px] overflow-hidden">
               <AnimatePresence mode="wait" custom={direction} initial={false}>
                 <motion.div
                   key={currentStep}
                   custom={direction}
                   variants={stepVariants}
                   initial="initial"
                   animate="animate"
                   exit="exit"
                   className="w-full"
                 >
                   {submitError && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 bg-red-50 border border-red-100 rounded-xl p-4 flex gap-3 text-red-700"
                      >
                        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-sm">Action Required</p>
                          <p className="text-sm opacity-90">{submitError}</p>
                        </div>
                      </motion.div>
                    )}

                   {/* STEP 1: SERVICE */}
                   {currentStep === 0 && (
                     <div>
                       <div className="mb-6">
                          <h2 className="text-xl md:text-2xl font-bold text-slate-900">What do you need?</h2>
                          <p className="text-slate-500 mt-1">Choose the service that best matches your job.</p>
                       </div>
                       <div className="grid sm:grid-cols-2 gap-3">
                         {services.map((service) => {
                           const isSelected = selectedService === service.id;
                           return (
                             <label
                               key={service.id}
                               className={cn(
                                 'relative flex gap-4 p-4 cursor-pointer rounded-xl border transition-all focus-within:ring-2 focus-within:ring-accent/30',
                                 isSelected
                                   ? 'border-accent bg-accent/5 ring-1 ring-accent'
                                   : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                               )}
                             >
                               <input
                                 type="radio"
                                 value={service.id}
                                 {...register('serviceId', { required: true })}
                                 className="sr-only"
                               />
                               <span className={cn(
                                 'h-10 w-10 rounded-lg flex items-center justify-center shrink-0 transition-colors',
                                 isSelected ? 'bg-accent text-white' : 'bg-slate-100 text-slate-600'
                               )}>
                                 <service.icon className="h-5 w-5" />
                               </span>
                               <span className="flex-1 min-w-0">
                                 <span className="flex items-start justify-between gap-2">
                                   <span className="font-semibold text-slate-900 leading-snug">{service.title}</span>
                                   {isSelected && <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />}
                                 </span>
                                 <span className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                                   <Clock className="h-3 w-3" />
                                   Typically {service.timeframe}
                                 </span>
                                 <span className="text-sm text-slate-500 leading-relaxed mt-2 line-clamp-2">{service.description}</span>
                               </span>
                             </label>
                           );
                         })}
                       </div>
                     </div>
                   )}

                   {/* STEP 2: JOB DETAILS */}
                   {currentStep === 1 && (
                     <div className="space-y-7">
                       <div>
                          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Job Details</h2>
                          <p className="text-slate-500 mt-1">Tell us more about the property and requirements.</p>
                       </div>

                       <fieldset>
                         <legend className={labelClass}>Estimated size</legend>
                         <div className="grid grid-cols-3 gap-3">
                           {jobSizes.map((size) => (
                             <label key={size.value} className={cn(
                               'flex flex-col items-center justify-center p-4 rounded-xl border cursor-pointer transition-all text-center focus-within:ring-2 focus-within:ring-accent/30',
                               jobSize === size.value
                                 ? 'border-accent bg-accent/5 ring-1 ring-accent'
                                 : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                             )}>
                               <input
                                 type="radio"
                                 value={size.value}
                                 {...register('jobSize')}
                                 className="sr-only"
                               />
                               <span className="font-semibold text-slate-900">{size.label}</span>
                               <span className="text-xs text-slate-500 mt-0.5">{size.hint}</span>
                             </label>
                           ))}
                         </div>
                       </fieldset>

                       <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_160px] gap-5">
                         <div>
                           <label htmlFor="booking-suburb" className={labelClass}>Suburb</label>
                           <div className="relative">
                             <MapPin className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" />
                             <input
                               id="booking-suburb"
                               type="text"
                               {...register('suburb', {
                                 required: 'Suburb is required',
                                 minLength: { value: 2, message: 'Too short' },
                                 pattern: { value: /^[a-zA-Z\s'-]+$/, message: 'Invalid characters' }
                               })}
                               className={cn(inputClass, 'pl-11', errors.suburb && 'border-red-300')}
                               placeholder="e.g. Richmond"
                             />
                           </div>
                           <FieldError error={errors.suburb} />
                         </div>
                         <div>
                           <label htmlFor="booking-postcode" className={labelClass}>Postcode</label>
                           <input
                             id="booking-postcode"
                             type="tel"
                             {...register('postcode', {
                               required: 'Required',
                               pattern: { value: /^[0-9]{4}$/, message: 'Must be 4 digits' }
                             })}
                             maxLength={4}
                             className={cn(inputClass, errors.postcode && 'border-red-300')}
                             placeholder="0000"
                           />
                           <FieldError error={errors.postcode} />
                         </div>
                       </div>

                       <div>
                         <label htmlFor="booking-description" className={labelClass}>Additional details <span className="text-slate-400 font-normal">(optional)</span></label>
                         <textarea
                           id="booking-description"
                           {...register('description')}
                           rows={4}
                           className={cn(inputClass, 'h-auto p-4')}
                           placeholder="Describe the job... (e.g. 'Tiles are already purchased', 'Need old tiles removed')"
                         />
                       </div>
                     </div>
                   )}

                   {/* STEP 3: SCHEDULE */}
                   {currentStep === 2 && (
                     <div className="space-y-7">
                       <div>
                          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Preferred Schedule</h2>
                          <p className="text-slate-500 mt-1">When would you like the work to commence?</p>
                       </div>

                       <div className="sm:max-w-xs">
                         <label htmlFor="booking-date" className={labelClass}>Preferred date</label>
                         <div className="relative">
                           <Calendar className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400 z-10 pointer-events-none" />
                           <input
                             id="booking-date"
                             type="date"
                             {...register('date', { required: 'Date is required' })}
                             min={new Date().toISOString().split('T')[0]}
                             className={cn(inputClass, 'pl-11 appearance-none', errors.date && 'border-red-300')}
                           />
                         </div>
                         <FieldError error={errors.date} />
                       </div>

                       <fieldset>
                         <legend className={labelClass}>Preferred time</legend>
                         <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                           {timeSlots.map((slot) => (
                             <label key={slot.value} className={cn(
                               'flex sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-1 p-4 rounded-xl border cursor-pointer transition-all focus-within:ring-2 focus-within:ring-accent/30',
                               timeSlot === slot.value
                                 ? 'border-accent bg-accent/5 ring-1 ring-accent'
                                 : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                             )}>
                               <input
                                 type="radio"
                                 value={slot.value}
                                 {...register('timeSlot', { required: 'Time is required' })}
                                 className="sr-only"
                               />
                               <span className="font-semibold text-slate-900">{slot.label}</span>
                               <span className="text-xs text-slate-500">{slot.hint}</span>
                             </label>
                           ))}
                         </div>
                         <FieldError error={errors.timeSlot} />
                       </fieldset>

                       <div className="bg-slate-50 p-4 rounded-xl flex gap-3 text-slate-600 border border-slate-200">
                         <AlertCircle className="h-5 w-5 shrink-0 text-slate-400" />
                         <p className="text-sm leading-relaxed">
                           This is a preferred time. We will confirm the actual appointment time with you via phone or email after reviewing the job requirements.
                         </p>
                       </div>
                     </div>
                   )}

                   {/* STEP 4: CONTACT */}
                   {currentStep === 3 && (
                     <div className="space-y-7">
                       <div>
                          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Contact Details</h2>
                          <p className="text-slate-500 mt-1">How can we reach you regarding this booking?</p>
                       </div>

                       <div className="space-y-5">
                          <div>
                            <label htmlFor="booking-name" className={labelClass}>Full name</label>
                            <div className="relative">
                              <UserIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" />
                              <input
                                id="booking-name"
                                type="text"
                                {...register('name', { required: 'Name is required' })}
                                className={cn(inputClass, 'pl-11', errors.name && 'border-red-300')}
                                placeholder="John Doe"
                              />
                            </div>
                            <FieldError error={errors.name} />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                              <label htmlFor="booking-email" className={labelClass}>Email</label>
                              <div className="relative">
                                <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" />
                                <input
                                  id="booking-email"
                                  type="email"
                                  {...register('email', {
                                    required: 'Email is required',
                                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                                  })}
                                  className={cn(inputClass, 'pl-11', errors.email && 'border-red-300')}
                                  placeholder="john@example.com"
                                />
                              </div>
                              <FieldError error={errors.email} />
                            </div>

                            <div>
                              <label htmlFor="booking-phone" className={labelClass}>Phone</label>
                              <div className="relative">
                                <Phone className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" />
                                <input
                                  id="booking-phone"
                                  type="tel"
                                  {...register('phone', {
                                    required: 'Phone is required',
                                    validate: v => !v || isValidAustralianPhone(v) || 'Invalid phone'
                                  })}
                                  className={cn(inputClass, 'pl-11', errors.phone && 'border-red-300')}
                                  placeholder="0451 270 951"
                                />
                              </div>
                              <FieldError error={errors.phone} />
                            </div>
                          </div>

                          {/* Files */}
                          <div className="pt-2">
                             <span className={labelClass}>Photos / plans <span className="text-slate-400 font-normal">(optional)</span></span>
                             <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-accent hover:bg-accent/5 transition-all group cursor-pointer relative">
                               <input
                                 type="file"
                                 multiple
                                 accept="image/*,.pdf"
                                 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                 onChange={handleFileSelect}
                               />
                               <div className="flex flex-col items-center">
                                 <Upload className="h-6 w-6 text-slate-400 group-hover:text-accent mb-2 transition-colors" />
                                 <p className="text-sm font-medium text-slate-700">Click to upload, or drop files here</p>
                                 <p className="text-xs text-slate-400 mt-1">Images or PDF · Max 5 files, 10MB each</p>
                               </div>
                             </div>

                             {/* File Previews */}
                             {uploadedFiles.length > 0 && (
                               <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-3">
                                 {previews.map((preview, i) => (
                                   <div key={i} className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-50">
                                     <button
                                       type="button"
                                       onClick={() => removeFile(i)}
                                       aria-label={`Remove ${preview.file.name}`}
                                       className="absolute top-1 right-1 z-20 bg-white/90 rounded-full p-1 text-slate-500 hover:text-red-500 shadow-sm"
                                     >
                                       <XIcon className="h-3 w-3" />
                                     </button>
                                     {preview.url ? (
                                       <img src={preview.url} alt="" className="w-full h-full object-cover" />
                                     ) : (
                                       <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                                         <FileText className="h-6 w-6 text-slate-300 mb-1" />
                                         <span className="text-[10px] text-slate-500 truncate w-full">{preview.file.name}</span>
                                       </div>
                                     )}
                                   </div>
                                 ))}
                               </div>
                             )}
                             {errors.files && <p className="text-red-600 text-xs mt-2">{errors.files.message}</p>}
                          </div>
                       </div>
                     </div>
                   )}

                   {/* STEP 5: REVIEW */}
                   {currentStep === 4 && (
                     <div className="space-y-6">
                       <div>
                          <h2 className="text-xl md:text-2xl font-bold text-slate-900">Review & Confirm</h2>
                          <p className="text-slate-500 mt-1">Please check your details before submitting.</p>
                       </div>

                       <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 p-5">
                         <ReviewCard title="Service" onEdit={() => setCurrentStep(0)} icon={selectedServiceData?.icon}>
                           <p className="text-sm font-medium text-slate-900">
                             {selectedServiceData?.title || 'Not selected'}
                           </p>
                         </ReviewCard>

                         <ReviewCard title="Job Details" onEdit={() => setCurrentStep(1)} icon={Briefcase}>
                           <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                             <div>
                               <span className="text-slate-500 block text-xs">Size</span>
                               <span className="font-medium text-slate-900 capitalize">{jobSize}</span>
                             </div>
                             <div>
                               <span className="text-slate-500 block text-xs">Location</span>
                               <span className="font-medium text-slate-900">{suburb}, {postcode}</span>
                             </div>
                             {watch('description') && (
                               <div className="col-span-2">
                                 <span className="text-slate-500 block text-xs">Notes</span>
                                 <span className="text-slate-900 line-clamp-2">{watch('description')}</span>
                               </div>
                             )}
                           </div>
                         </ReviewCard>

                         <ReviewCard title="Schedule" onEdit={() => setCurrentStep(2)} icon={Calendar}>
                           <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                             <div>
                               <span className="text-slate-500 block text-xs">Date</span>
                               <span className="font-medium text-slate-900">{formatDate(date) || '-'}</span>
                             </div>
                             <div>
                               <span className="text-slate-500 block text-xs">Time</span>
                               <span className="font-medium text-slate-900 capitalize">{timeSlot}</span>
                             </div>
                           </div>
                         </ReviewCard>

                         <ReviewCard title="Contact" onEdit={() => setCurrentStep(3)} icon={UserIcon}>
                           <div className="space-y-0.5 text-sm">
                             <p className="font-medium text-slate-900">{watch('name')}</p>
                             <p className="text-slate-600">{watch('email')}</p>
                             <p className="text-slate-600">{watch('phone')}</p>
                             {uploadedFiles.length > 0 && (
                               <p className="pt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                 <FileText className="h-3 w-3" />
                                 {uploadedFiles.length} file(s) attached
                               </p>
                             )}
                           </div>
                         </ReviewCard>
                       </div>

                       <p className="text-xs text-slate-500">
                         By confirming, you agree to our Terms of Service. Booking is subject to availability.
                       </p>
                     </div>
                   )}
                 </motion.div>
               </AnimatePresence>
            </div>

            {/* Footer Actions */}
            <div className="px-6 md:px-8 py-4 border-t border-slate-100 bg-white/90 backdrop-blur-md rounded-b-2xl flex justify-between items-center sticky bottom-0 z-20">
              <Button
                type="button"
                variant="ghost"
                onClick={prevStep}
                disabled={currentStep === 0}
                className={cn(
                  'text-slate-500 hover:text-slate-900 pl-0 md:pl-4 hover:bg-transparent md:hover:bg-slate-100',
                  currentStep === 0 && 'opacity-0 pointer-events-none'
                )}
              >
                <ChevronLeft className="h-5 w-5 mr-1" />
                Back
              </Button>

              {currentStep === steps.length - 1 ? (
                <Button
                  type="button" // Important: keep this as button to prevent implicit submit
                  size="lg"
                  onClick={() => handleSubmit(onSubmit)()}
                  disabled={isSubmitting}
                  className="bg-accent hover:bg-yellow-600 text-white shadow-lg shadow-accent/20 min-w-[170px]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Confirm Booking
                      <Check className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  onClick={nextStep}
                  className="bg-primary hover:bg-slate-800 text-white min-w-[140px]"
                >
                  Continue
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </form>
        </div>

        <aside className="hidden lg:block sticky top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Your booking</h2>
            <BookingSummary rows={summaryRows} />
          </div>
          <div className="bg-primary text-white rounded-2xl p-6">
            <ul className="space-y-3 text-sm">
              {assurances.map((item) => (
                <li key={item} className="flex gap-2.5 items-start">
                  <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-5 pt-5 border-t border-white/10">
              <p className="text-xs text-slate-400 mb-1">Need help?</p>
              <a href={telHref(phone)} className="inline-flex items-center gap-2 font-semibold hover:text-accent transition-colors">
                <Phone className="h-4 w-4" />
                {phone}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
