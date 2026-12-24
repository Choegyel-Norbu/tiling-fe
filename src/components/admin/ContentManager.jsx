import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Eye, EyeOff, Film, Image as ImageIcon, Link2, Loader2, Pencil, Plus, Star, Trash2, Upload } from 'lucide-react';
import { cn } from '../../utils/cn';
import { contentAPI } from '../../services/api';
import { clearSiteContentCache, DEFAULT_SETTINGS } from '../../hooks/useSiteContent';
import { SERVICE_ICONS } from '../../hooks/useServices';
import { Dialog } from '../ui/Dialog';

const toLines = (values) => (values ?? []).map((value) => value.trim()).filter(Boolean);

const RESOURCES = {
  gallery: {
    label: 'Gallery',
    singular: 'gallery item',
    api: contentAPI.admin.gallery,
    titleOf: (item) => item.title,
    subtitleOf: (item) => [item.category, item.videoUrl ? `Video ${item.videoLength || ''}`.trim() : null].filter(Boolean).join(' · '),
    imageOf: (item) => item.imageUrl,
    lookup: 'galleryCategories',
    empty: { title: '', category: '', description: '', imageUrl: '', videoUrl: '', videoLength: '', width: null, height: null, displayOrder: 0, published: true },
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, max: 200 },
      { name: 'category', label: 'Category', type: 'select', optionsFrom: 'galleryCategories', required: true, help: 'Add or rename categories in the Categories tab.' },
      { name: 'description', label: 'Description', type: 'textarea', max: 1000 },
      { name: 'imageUrl', label: 'Photo', type: 'image', required: true, trackSize: true, help: 'Shown in the gallery grid. For videos this is the cover image.' },
      { name: 'videoUrl', label: 'Video (optional)', type: 'video' },
      { name: 'videoLength', label: 'Video length', type: 'text', placeholder: '0:45', max: 20 },
    ],
  },
  galleryCategories: {
    label: 'Gallery categories',
    singular: 'category',
    api: contentAPI.admin.galleryCategories,
    publishable: false,
    titleOf: (item) => item.name,
    subtitleOf: (item) => `Filter link: /gallery?type=${item.slug}`,
    imageOf: () => null,
    empty: { name: '', displayOrder: 0 },
    deleteNote: 'Categories that still have gallery items cannot be deleted. Move those items first.',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 50, placeholder: 'Outdoor & Pools', help: 'Shown as a filter button on the Gallery page. Renaming moves its gallery items too.' },
    ],
  },
  services: {
    label: 'Services',
    singular: 'service',
    api: contentAPI.admin.services,
    titleOf: (item) => item.title,
    subtitleOf: (item) => [item.timeframe && `Typically ${item.timeframe}`, `/services#${item.slug}`].filter(Boolean).join(' · '),
    imageOf: (item) => item.imageUrl,
    iconOf: (item) => SERVICE_ICONS[item.icon],
    deleteNote: 'Services that already have bookings cannot be deleted. Hide them instead.',
    prepare: (form) => ({ ...form, idealFor: toLines(form.idealFor), materials: toLines(form.materials) }),
    empty: { title: '', summary: '', description: '', icon: 'Hammer', imageUrl: '', timeframe: '', idealFor: [], materials: [], displayOrder: 0, published: true },
    fields: [
      { name: 'title', label: 'Service name', type: 'text', required: true, max: 100 },
      { name: 'summary', label: 'Short summary', type: 'textarea', rows: 2, max: 300, help: 'One sentence for the Home page card.' },
      { name: 'description', label: 'Full description', type: 'textarea', required: true, max: 2000 },
      { name: 'icon', label: 'Icon', type: 'icon' },
      { name: 'imageUrl', label: 'Photo', type: 'image' },
      { name: 'timeframe', label: 'Typical timeframe', type: 'text', max: 50, placeholder: '1-3 days' },
      { name: 'idealFor', label: 'Ideal for', type: 'lines', placeholder: 'Bathrooms\nShowers\nBalconies', help: 'One per line.' },
      { name: 'materials', label: 'Materials we work with', type: 'lines', placeholder: 'Liquid membrane\nSheet membrane', help: 'One per line.' },
    ],
  },
  team: {
    label: 'Team',
    singular: 'team member',
    api: contentAPI.admin.team,
    titleOf: (item) => item.name,
    subtitleOf: (item) => item.role,
    imageOf: (item) => item.photoUrl,
    empty: { name: '', role: '', bio: '', photoUrl: '', displayOrder: 0, published: true },
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, max: 100 },
      { name: 'role', label: 'Role', type: 'text', required: true, max: 100, placeholder: 'Lead Tiler' },
      { name: 'bio', label: 'Short bio', type: 'textarea', max: 1000 },
      { name: 'photoUrl', label: 'Photo', type: 'image', required: true },
    ],
  },
  testimonials: {
    label: 'Reviews',
    singular: 'review',
    api: contentAPI.admin.testimonials,
    shareLink: '/review',
    editable: false,
    titleOf: (item) => item.authorName,
    subtitleOf: (item) => `${'★'.repeat(item.rating)}${item.location ? ` · ${item.location}` : ''}`,
    imageOf: (item) => item.photoUrl,
    bodyOf: (item) => item.quote,
    empty: { authorName: '', location: '', quote: '', rating: 5, photoUrl: '', displayOrder: 0, published: true },
    fields: [
      { name: 'authorName', label: 'Customer name', type: 'text', required: true, max: 100 },
      { name: 'location', label: 'Suburb', type: 'text', max: 100, placeholder: 'Joondalup' },
      { name: 'quote', label: 'Review', type: 'textarea', required: true, max: 1000 },
      { name: 'rating', label: 'Rating', type: 'rating' },
      { name: 'photoUrl', label: 'Customer photo (optional)', type: 'image' },
    ],
  },
};

const SETTING_FIELDS = [
  { group: 'Contact', fields: [
    { name: 'phone', label: 'Phone' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'address', label: 'Address / service area' },
  ] },
  { group: 'Business', fields: [
    { name: 'licence_number', label: 'Licence number' },
    { name: 'abn', label: 'ABN' },
  ] },
  { group: 'Opening hours', fields: [
    { name: 'hours_weekdays', label: 'Weekdays' },
    { name: 'hours_saturday', label: 'Saturday' },
    { name: 'hours_sunday', label: 'Sunday' },
  ] },
  { group: 'Social links', fields: [
    { name: 'facebook_url', label: 'Facebook page', placeholder: 'https://facebook.com/…' },
    { name: 'instagram_url', label: 'Instagram profile', placeholder: 'https://instagram.com/…' },
    { name: 'tiktok_url', label: 'TikTok profile', placeholder: 'https://www.tiktok.com/@…' },
    { name: 'youtube_url', label: 'YouTube channel', placeholder: 'https://www.youtube.com/@…' },
  ] },
];

const TABS = [
  { id: 'gallery', label: 'Gallery' },
  { id: 'galleryCategories', label: 'Categories' },
  { id: 'services', label: 'Services' },
  { id: 'team', label: 'Team' },
  { id: 'testimonials', label: 'Reviews' },
  { id: 'settings', label: 'Site details' },
];

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';
const labelClass = 'block text-sm font-medium text-slate-700 mb-1';

export function ContentManager() {
  const [tab, setTab] = useState('gallery');

  return (
    <div className="space-y-6">
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm w-fit max-w-full">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              tab === item.id ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'settings' ? <SettingsPanel /> : <ResourcePanel key={tab} config={RESOURCES[tab]} />}
    </div>
  );
}

function ResourcePanel({ config }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [lookupItems, setLookupItems] = useState([]);
  const publishable = config.publishable !== false;
  const [linkCopied, setLinkCopied] = useState(false);

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${config.shareLink}`);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setError(`Could not copy. Share this link: ${window.location.origin}${config.shareLink}`);
    }
  };

  const refresh = useCallback(async () => {
    try {
      const [response, lookupResponse] = await Promise.all([
        config.api.list(),
        config.lookup ? RESOURCES[config.lookup].api.list() : Promise.resolve(null),
      ]);
      setItems(response.data || []);
      if (lookupResponse) setLookupItems(lookupResponse.data || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [config]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save = async (form) => {
    const { id, ...payload } = config.prepare ? config.prepare(form) : form;
    if (id) {
      await config.api.update(id, payload);
    } else {
      await config.api.create(payload);
    }
    clearSiteContentCache();
    setEditing(null);
    await refresh();
  };

  const togglePublished = async (item) => {
    setBusyId(item.id);
    try {
      if (config.api.setPublished) {
        await config.api.setPublished(item.id, !item.published);
      } else {
        const { id, ...payload } = item;
        await config.api.update(id, { ...payload, published: !item.published });
      }
      clearSiteContentCache();
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    const item = deleting;
    setBusyId(item.id);
    try {
      await config.api.remove(item.id);
      clearSiteContentCache();
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
      setBusyId(null);
    }
  };

  const nextOrder = items.reduce((max, item) => Math.max(max, item.displayOrder ?? 0), 0) + 1;
  const publishedCount = items.filter((item) => item.published).length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between md:p-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 md:text-lg">{config.label}</h3>
          <p className="text-sm text-slate-500">
            {isLoading ? 'Loading…' : publishable ? `${items.length} total · ${publishedCount} shown on the website` : `${items.length} total`}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {config.shareLink && (
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {linkCopied ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Link2 className="h-4 w-4" />}
              {linkCopied ? 'Link copied' : 'Copy review link for clients'}
            </button>
          )}
        </div>
      </div>

      {config.shareLink && (
        <p className="border-b border-slate-100 px-4 py-3 text-sm text-slate-500 md:px-6">
          Send this link to your clients. Reviews they submit arrive here as <span className="font-medium">Hidden</span> — click the crossed-out eye icon to show one on the website.
        </p>
      )}

      {error && (
        <div className="mx-4 mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 md:mx-6">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : items.length === 0 ? (
        <p className="p-12 text-center text-sm text-slate-500">Nothing here yet. Add the first {config.singular}.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 p-4 md:gap-4 md:px-6">
              <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 md:h-16 md:w-16">
                {config.imageOf(item) ? (
                  <img src={config.imageOf(item)} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    {React.createElement(config.iconOf?.(item) ?? ImageIcon, { className: 'h-5 w-5' })}
                  </div>
                )}
                {item.videoUrl && (
                  <span className="absolute bottom-1 right-1 rounded bg-black/70 p-0.5 text-white">
                    <Film className="h-3 w-3" />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium text-slate-900">{config.titleOf(item)}</p>
                  {publishable && (
                    <span className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-medium',
                      item.published ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                    )}>
                      {item.published ? 'Published' : 'Hidden'}
                    </span>
                  )}
                </div>
                <p className="truncate text-sm text-slate-500">{config.subtitleOf(item)}</p>
                {config.bodyOf && <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{config.bodyOf(item)}</p>}
              </div>
              <div className="flex items-center gap-1">
                {publishable && (
                  <IconButton
                    label={item.published ? 'Hide from website' : 'Show on website'}
                    onClick={() => togglePublished(item)}
                    disabled={busyId === item.id}
                  >
                    {item.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </IconButton>
                )}
                {config.editable !== false && (
                  <IconButton label="Edit" onClick={() => setEditing(item)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                )}
                <IconButton label="Delete" onClick={() => setDeleting(item)} danger>
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit ${config.singular}` : `Add ${config.singular}`}
        maxWidth="lg"
      >
        {editing && (
          <ItemForm
            config={config}
            initial={editing}
            lookups={{ [config.lookup]: lookupItems.map((entry) => entry.name) }}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>

      <Dialog isOpen={Boolean(deleting)} onClose={() => setDeleting(null)} title={`Delete ${config.singular}?`} maxWidth="sm">
        {deleting && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-slate-900">{config.titleOf(deleting)}</span> will be removed from the website and the dashboard. This cannot be undone.{publishable && ' To take it down temporarily, hide it instead.'}
            </p>
            {config.deleteNote && <p className="text-xs text-slate-500">{config.deleteNote}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleting(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={busyId === deleting.id}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyId === deleting.id && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

const publishable = (config) => config.publishable !== false;

function IconButton({ label, onClick, disabled, danger, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'rounded-lg p-2 transition-colors disabled:opacity-50',
        danger ? 'text-slate-500 hover:bg-red-50 hover:text-red-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
      )}
    >
      {children}
    </button>
  );
}

function ItemForm({ config, initial, lookups, onSave, onCancel }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);

  const set = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    config.fields.forEach((field) => {
      const value = form[field.name];
      if (field.type === 'lines') {
        const lines = toLines(value);
        if (lines.length > 20) next[field.name] = 'Keep it to 20 lines or fewer';
        else if (lines.some((line) => line.length > 100)) next[field.name] = 'Keep each line under 100 characters';
        return;
      }
      if (field.required && !String(value ?? '').trim()) next[field.name] = `${field.label} is required`;
      else if (field.max && String(value ?? '').length > field.max) next[field.name] = `Keep it under ${field.max} characters`;
    });
    if (form.displayOrder === '' || Number(form.displayOrder) < 0) next.displayOrder = 'Use 0 or more';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await onSave({ ...form, displayOrder: Number(form.displayOrder) });
    } catch (err) {
      setSaveError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {config.fields.map((field) => (
        <div key={field.name}>
          <label className={labelClass} htmlFor={`content-${field.name}`}>
            {field.label}
            {field.required && <span className="text-red-500"> *</span>}
          </label>
          <FieldInput
            field={field}
            options={field.optionsFrom ? lookups[field.optionsFrom] ?? [] : field.options}
            value={form[field.name]}
            onChange={(value) => set(field.name, value)}
            onSize={(width, height) => setForm((prev) => (prev.width === width && prev.height === height ? prev : { ...prev, width, height }))}
            onUploading={(isUploading) => setUploadingField(isUploading ? field.name : null)}
          />
          {field.help && <p className="mt-1 text-xs text-slate-500">{field.help}</p>}
          {errors[field.name] && <p className="mt-1 text-xs text-red-600">{errors[field.name]}</p>}
        </div>
      ))}

      <div className={cn('grid gap-4', publishable(config) ? 'grid-cols-2' : 'grid-cols-1')}>
        <div>
          <label className={labelClass} htmlFor="content-displayOrder">Display order</label>
          <input
            id="content-displayOrder"
            type="number"
            min="0"
            value={form.displayOrder}
            onChange={(e) => set('displayOrder', e.target.value)}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-slate-500">Lower numbers appear first.</p>
          {errors.displayOrder && <p className="mt-1 text-xs text-red-600">{errors.displayOrder}</p>}
        </div>
        {publishable(config) && <div>
          <span className={labelClass}>Visibility</span>
          <label className="flex h-[38px] cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => set('published', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[var(--color-accent)]"
            />
            Show on website
          </label>
        </div>}
      </div>

      {saveError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          {saveError}
        </div>
      )}

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving || Boolean(uploadingField)}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-60"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          {uploadingField ? 'Uploading…' : 'Save'}
        </button>
      </div>
    </form>
  );
}

function FieldInput({ field, options, value, onChange, onSize, onUploading }) {
  const id = `content-${field.name}`;

  if (field.type === 'textarea') {
    return <textarea id={id} rows={field.rows ?? 4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputClass} />;
  }
  if (field.type === 'lines') {
    return (
      <textarea
        id={id}
        rows={5}
        value={(value ?? []).join('\n')}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value.split('\n'))}
        className={inputClass}
      />
    );
  }
  if (field.type === 'select') {
    const choices = value && !options.includes(value) ? [value, ...options] : options;
    return (
      <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        {!value && <option value="" disabled>Choose…</option>}
        {choices.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    );
  }
  if (field.type === 'icon') {
    return (
      <div id={id} role="radiogroup" aria-label={field.label} className="grid grid-cols-8 gap-2">
        {Object.entries(SERVICE_ICONS).map(([name, glyph]) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={value === name}
            aria-label={name}
            title={name}
            onClick={() => onChange(name)}
            className={cn(
              'flex aspect-square items-center justify-center rounded-lg border transition-colors',
              value === name ? 'border-accent bg-accent/10 text-accent' : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800'
            )}
          >
            {React.createElement(glyph, { className: 'h-5 w-5' })}
          </button>
        ))}
      </div>
    );
  }
  if (field.type === 'rating') {
    return (
      <div id={id} className="flex gap-1" role="radiogroup" aria-label={field.label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            onClick={() => onChange(star)}
            className="p-1"
          >
            <Star className={cn('h-6 w-6', star <= value ? 'fill-accent text-accent' : 'text-slate-300')} />
          </button>
        ))}
      </div>
    );
  }
  if (field.type === 'image' || field.type === 'video') {
    return <MediaInput id={id} field={field} value={value} onChange={onChange} onSize={onSize} onUploading={onUploading} />;
  }
  return (
    <input
      id={id}
      type="text"
      value={value ?? ''}
      placeholder={field.placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
    />
  );
}

function MediaInput({ id, field, value, onChange, onSize, onUploading }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const isVideo = field.type === 'video';

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError(null);
    setIsUploading(true);
    onUploading(true);
    try {
      onChange(await contentAPI.admin.upload(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
      onUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {value && (
        <div className="relative w-fit overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {isVideo ? (
            <video src={value} className="max-h-40" controls preload="metadata" />
          ) : (
            <img
              src={value}
              alt=""
              className="max-h-40 object-contain"
              onLoad={(e) => field.trackSize && onSize(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
            />
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={id}
          className={cn(
            'inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50',
            isUploading && 'pointer-events-none opacity-60'
          )}
        >
          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {isUploading ? 'Uploading…' : value ? `Replace ${isVideo ? 'video' : 'photo'}` : `Upload ${isVideo ? 'video' : 'photo'}`}
        </label>
        <input
          id={id}
          type="file"
          accept={isVideo ? 'video/mp4,video/webm,video/quicktime' : 'image/jpeg,image/png,image/webp,image/gif'}
          onChange={handleFile}
          className="sr-only"
        />
        {value && !field.required && !isUploading && (
          <button type="button" onClick={() => onChange('')} className="text-sm text-slate-500 hover:text-red-600">
            Remove
          </button>
        )}
        <span className="text-xs text-slate-400">{isVideo ? 'MP4, WebM or MOV' : 'JPG, PNG, WebP or GIF'}, up to 50 MB</span>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function SettingsPanel() {
  const [values, setValues] = useState(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    contentAPI.admin.getSettings()
      .then((response) => setValues(response.data))
      .catch((err) => setMessage({ type: 'error', text: err.message }))
      .finally(() => setIsLoading(false));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    const badLink = ['facebook_url', 'instagram_url'].find((key) => values[key] && !/^https:\/\/\S+$/.test(values[key].trim()));
    if (badLink) {
      setMessage({ type: 'error', text: 'Social links must start with https://' });
      return;
    }
    setIsSaving(true);
    setMessage(null);
    try {
      const response = await contentAPI.admin.updateSettings(values);
      setValues(response.data);
      clearSiteContentCache();
      setMessage({ type: 'success', text: 'Site details saved. The website now shows the new details.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-12 shadow-sm">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white shadow-sm" noValidate>
      <div className="border-b border-slate-100 p-4 md:p-6">
        <h3 className="text-base font-bold text-slate-900 md:text-lg">Site details</h3>
        <p className="text-sm text-slate-500">Shown in the header, footer, contact section and booking page.</p>
      </div>
      <div className="space-y-6 p-4 md:p-6">
        {SETTING_FIELDS.map((group) => (
          <fieldset key={group.group}>
            <legend className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{group.group}</legend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.fields.map((field) => (
                <div key={field.name}>
                  <label className={labelClass} htmlFor={`setting-${field.name}`}>{field.label}</label>
                  <input
                    id={`setting-${field.name}`}
                    type={field.type || 'text'}
                    value={values[field.name] ?? ''}
                    placeholder={field.placeholder}
                    maxLength={500}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
        <div className="min-h-5 text-sm">
          {message && (
            <span className={cn('inline-flex items-center gap-1.5', message.type === 'error' ? 'text-red-600' : 'text-green-700')}>
              {message.type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
              {message.text}
            </span>
          )}
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-60"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save details
        </button>
      </div>
    </form>
  );
}
