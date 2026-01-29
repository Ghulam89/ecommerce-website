import { useState, useEffect } from 'react';
import { siteSettingsAPI, uploadAPI, ASSET_BASE } from '@/utils/api';

const ContentBranding = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerFiles, setBannerFiles] = useState([]);
  const [imageErrors, setImageErrors] = useState(new Set());
  const [form, setForm] = useState({
    footerText: '',
    copyright: '',
    tagline: '',
    deliveryLabel: 'Delivery to',
    deliveryPlace: 'USA',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await siteSettingsAPI.get();
      console.log('Fetched settings:', data);
      console.log('Logo URL:', data?.logo);
      console.log('Banners:', data?.banners);
      setSettings(data);
      setImageErrors(new Set());
      setForm({
        footerText: data?.staticContent?.footerText ?? 'All rights reserved',
        copyright: data?.staticContent?.copyright ?? '@almustafa developer',
        tagline: data?.staticContent?.tagline ?? '',
        deliveryLabel: data?.staticContent?.deliveryLabel ?? 'Delivery to',
        deliveryPlace: data?.staticContent?.deliveryPlace ?? 'USA',
      });
    } catch (err) {
      console.error('Failed to fetch site settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const assetUrl = (path) => {
    if (!path) return '';
    // If already a full URL, return as is
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    
    // In development, use proxy (path already starts with /)
    // In production, prepend ASSET_BASE
    const base = ASSET_BASE ?? '';
    
    // Ensure path starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    
    // If base is empty (dev mode with proxy), just return the path
    // Otherwise, combine base + path
    const finalUrl = base ? `${base}${normalizedPath}` : normalizedPath;
    
    return finalUrl;
  };

  const handleLogoChange = (e) => {
    const f = e.target.files?.[0];
    if (f) setLogoFile(f);
  };

  const handleLogoUpload = async () => {
    if (!logoFile) return;
    setSaving(true);
    try {
      const res = await uploadAPI.uploadFile(logoFile, 'logo');
      console.log('Logo upload response:', res);
      if (!res.url) {
        throw new Error('Upload failed: No URL returned');
      }
      await siteSettingsAPI.update({ logo: res.url });
      setSettings((s) => ({ ...s, logo: res.url }));
      setLogoFile(null);
      fetchSettings();
    } catch (err) {
      console.error('Logo upload error:', err);
      alert(err.message || 'Logo upload failed');
    } finally {
      setSaving(false);
    }
  };

  const handleBannerAdd = (e) => {
    const files = Array.from(e.target.files || []);
    setBannerFiles((prev) => [...prev, ...files]);
  };

  const handleBannerRemove = (idx) => {
    setBannerFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleBannersUpload = async () => {
    if (bannerFiles.length === 0) return;
    setSaving(true);
    try {
      const existing = settings?.banners || [];
      let order = existing.length;
      const newBanners = [];

      for (const file of bannerFiles) {
        const res = await uploadAPI.uploadFile(file, 'banners');
        console.log('Banner upload response:', res);
        if (!res.url) {
          console.error('Upload failed for file:', file.name);
          continue;
        }
        newBanners.push({ url: res.url, order: order++ });
      }

      if (newBanners.length === 0) {
        throw new Error('No banners were uploaded successfully');
      }

      const updated = [...existing, ...newBanners];
      await siteSettingsAPI.update({ banners: updated });
      setSettings((s) => ({ ...s, banners: updated }));
      setBannerFiles([]);
      fetchSettings();
    } catch (err) {
      console.error('Banner upload error:', err);
      alert(err.message || 'Banner upload failed');
    } finally {
      setSaving(false);
    }
  };

  const handleBannerDelete = async (displayIdx) => {
    const sortedBanners = [...(settings?.banners || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
    const bannerToDelete = sortedBanners[displayIdx];
    if (!bannerToDelete) return;
    
    // Find the banner in the original array by matching order and url
    const list = (settings?.banners || []).filter((b) => {
      return !(b.order === bannerToDelete.order && b.url === bannerToDelete.url);
    });
    // Reorder remaining banners
    list.forEach((b, i) => (b.order = i));
    try {
      await siteSettingsAPI.update({ banners: list });
      setSettings((s) => ({ ...s, banners: list }));
      fetchSettings();
    } catch (err) {
      alert(err.message || 'Failed to remove banner');
    }
  };

  const handleStaticSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await siteSettingsAPI.update({
        staticContent: {
          footerText: form.footerText,
          copyright: form.copyright,
          tagline: form.tagline,
          deliveryLabel: form.deliveryLabel,
          deliveryPlace: form.deliveryPlace,
        },
      });
      fetchSettings();
    } catch (err) {
      alert(err.message || 'Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-amazon_blue mb-6">
        Content & Branding
      </h1>

      {/* Logo */}
      <section className="bg-white p-6 rounded-lg shadow-lg mb-6">
        <h2 className="text-xl font-bold text-amazon_blue mb-4">Website Logo</h2>
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-32 h-16 border border-gray-300 rounded overflow-hidden bg-gray-50 flex items-center justify-center">
            {logoFile ? (
              <img
                src={URL.createObjectURL(logoFile)}
                alt="New logo"
                className="max-w-full max-h-full object-contain"
              />
            ) : settings?.logo ? (
              <img
                src={assetUrl(settings.logo)}
                alt="Current logo"
                className="max-w-full max-h-full object-contain"
                onError={(e) => {
                  console.error('Logo image failed to load:', assetUrl(settings.logo));
                  e.target.style.display = 'none';
                }}
                onLoad={() => {
                  console.log('Logo image loaded successfully:', assetUrl(settings.logo));
                }}
              />
            ) : (
              <span className="text-gray-400 text-sm">No logo</span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="text-sm"
            />
            <button
              type="button"
              onClick={handleLogoUpload}
              disabled={!logoFile || saving}
              className="px-4 py-2 bg-amazon_blue text-white rounded hover:bg-amazon_yellow hover:text-black disabled:opacity-50"
            >
              {saving ? 'Uploading…' : 'Upload Logo'}
            </button>
          </div>
        </div>
      </section>

      {/* Banners */}
      <section className="bg-white p-6 rounded-lg shadow-lg mb-6">
        <h2 className="text-xl font-bold text-amazon_blue mb-4">
          Homepage Banners
        </h2>
        <p className="text-gray-600 text-sm mb-4">
          Upload images for the homepage carousel. Order is top to bottom.
        </p>

        <div className="flex flex-wrap gap-4 mb-4">
          {settings?.banners && settings.banners.length > 0 ? (
            [...(settings.banners || [])]
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map((b, idx) => {
                const imageUrl = assetUrl(b.url);
                const imageKey = `${b.order || idx}-${b.url}`;
                const hasError = imageErrors.has(imageKey);
                return (
                  <div
                    key={imageKey}
                    className="relative w-48 h-32 rounded border border-gray-200 overflow-hidden group bg-gray-100"
                  >
                    {!hasError && imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={`Banner ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error('Banner image failed to load:', {
                            originalUrl: b.url,
                            constructedUrl: imageUrl,
                            imageKey
                          });
                          setImageErrors((prev) => new Set([...prev, imageKey]));
                        }}
                        onLoad={() => {
                          console.log('Banner image loaded:', imageUrl);
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex flex-col items-center justify-center text-gray-400 text-xs p-2">
                        <div>{hasError ? 'Image not found' : 'Invalid URL'}</div>
                        {b.url && (
                          <div className="text-[10px] mt-1 break-all text-center">
                            {b.url}
                          </div>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleBannerDelete(idx)}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-sm transition-opacity z-10"
                    >
                      Remove
                    </button>
                    <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-2 py-1 rounded z-20">
                      #{idx + 1}
                    </div>
                  </div>
                );
              })
          ) : (
            <div className="w-full p-8 border-2 border-dashed border-gray-300 rounded-lg text-center bg-gray-50">
              <p className="text-gray-500 text-sm">No banners uploaded yet. Upload images below to get started.</p>
            </div>
          )}
        </div>

        {bannerFiles.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">New banners to upload ({bannerFiles.length}):</p>
            <div className="flex flex-wrap gap-4">
              {bannerFiles.map((f, idx) => (
                <div
                  key={idx}
                  className="relative w-48 h-32 rounded border border-gray-300 overflow-hidden bg-gray-100"
                >
                  <img
                    src={URL.createObjectURL(f)}
                    alt={`Preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleBannerRemove(idx)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                    title="Remove"
                  >
                    ×
                  </button>
                  <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-2 py-1 rounded truncate max-w-[90%]">
                    {f.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleBannerAdd}
            className="text-sm"
          />
          <button
            type="button"
            onClick={handleBannersUpload}
            disabled={bannerFiles.length === 0 || saving}
            className="px-4 py-2 bg-amazon_blue text-white rounded hover:bg-amazon_yellow hover:text-black disabled:opacity-50"
          >
            {saving ? 'Uploading…' : 'Upload Banners'}
          </button>
        </div>
      </section>

      {/* Static content */}
      <section className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold text-amazon_blue mb-4">
          Static Content
        </h2>
        <form onSubmit={handleStaticSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Footer text
            </label>
            <input
              type="text"
              value={form.footerText}
              onChange={(e) =>
                setForm((f) => ({ ...f, footerText: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded"
              placeholder="e.g. All rights reserved"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Copyright / credit
            </label>
            <input
              type="text"
              value={form.copyright}
              onChange={(e) =>
                setForm((f) => ({ ...f, copyright: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded"
              placeholder="e.g. @almustafa developer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) =>
                setForm((f) => ({ ...f, tagline: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded"
              placeholder="Optional site tagline"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery label (header)
              </label>
              <input
                type="text"
                value={form.deliveryLabel}
                onChange={(e) =>
                  setForm((f) => ({ ...f, deliveryLabel: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded"
                placeholder="Delivery to"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery place
              </label>
              <input
                type="text"
                value={form.deliveryPlace}
                onChange={(e) =>
                  setForm((f) => ({ ...f, deliveryPlace: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded"
                placeholder="USA"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-amazon_blue text-white rounded hover:bg-amazon_yellow hover:text-black disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save static content'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default ContentBranding;
