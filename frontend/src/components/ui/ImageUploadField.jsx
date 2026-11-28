import React, { useRef, useState } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { uploadImage } from '../../services/uploadService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';

const ImageUploadField = ({
  label = 'Upload Image',
  value,
  onChange,
  multiple = false,
  values = [],
  onChangeMultiple,
  hint = 'PNG, JPG, WEBP up to 5MB',
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      if (multiple && onChangeMultiple) {
        const uploadedUrls = [];
        for (const file of files) {
          const res = await uploadImage(file);
          if (res?.url) uploadedUrls.push(res.url);
        }
        onChangeMultiple([...(values || []), ...uploadedUrls]);
        toast.success(`${uploadedUrls.length} image(s) uploaded`);
      } else if (onChange) {
        const res = await uploadImage(files[0]);
        if (res?.url) {
          onChange(res.url);
          toast.success('Image uploaded');
        }
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to upload image'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-semibold text-slate-700">{label}</label>}

      {!multiple && value ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-cream-100 group">
          <img src={value} alt="Uploaded preview" className="w-full h-44 object-cover" />
          <div className="absolute inset-0 bg-slate-900/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-white text-slate-800 text-xs font-semibold shadow-sm hover:bg-cream-50"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1.5 rounded-xl bg-rose-600 text-white shadow-sm hover:bg-rose-700"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full border-2 border-dashed border-sage-200 hover:border-sage-400 bg-sage-50/40 hover:bg-sage-50 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 transition-colors disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 text-sage-600 animate-spin" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-sage-100 text-sage-700 flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
          )}
          <div className="text-center">
            <p className="text-sm font-semibold text-sage-800">
              {uploading ? 'Uploading...' : multiple ? 'Click to upload photos' : 'Click to upload image'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">{hint}</p>
          </div>
        </button>
      )}

      {multiple && values && values.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
          {values.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group"
            >
              <img src={url} alt={`Journal ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onChangeMultiple(values.filter((_, i) => i !== idx))}
                className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {!multiple && !value && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Optional — a themed pastel cover is used if left empty</span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleFiles}
        className="hidden"
      />
    </div>
  );
};

export default ImageUploadField;
