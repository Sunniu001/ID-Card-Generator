import { useState, useRef } from 'react';
import { Upload, Trash2, User, AlertCircle, PenTool } from 'lucide-react';
import { BLOOD_GROUPS, DESIGNATIONS } from '../../utils/constants';
import { validateEmployee } from '../../utils/validators';
import { formatInputDate } from '../../utils/formatters';
import { removeSignatureBackground } from '../../services/signatureService';

const EMPTY_FORM = {
  id: '',
  nameHindi: '',
  name: '',
  padHindi: '',
  designation: '',
  bloodGroup: '',
  dateOfIssue: formatInputDate(new Date()),
  validUpto: '',
  photo: null,
  photoFileName: '',
  signature: null,
  signatureFileName: '',
};

export default function EmployeeForm({
  initialData = null,
  existingIds = [],
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(initialData);
  const [formData, setFormData] = useState(() =>
    initialData
      ? {
          id: initialData.id || '',
          nameHindi: initialData.nameHindi || '',
          name: initialData.name || '',
          padHindi: initialData.padHindi || '',
          designation: initialData.designation || '',
          bloodGroup: initialData.bloodGroup || '',
          dateOfIssue: formatInputDate(initialData.dateOfIssue) || '',
          validUpto: formatInputDate(initialData.validUpto) || '',
          photo: initialData.photo || null,
          photoFileName: initialData.photoFileName || '',
          signature: initialData.signature || null,
          signatureFileName: initialData.signatureFileName || '',
        }
      : { ...EMPTY_FORM }
  );

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const signatureInputRef = useRef(null);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: 'Please select a valid image file (JPG, PNG, WebP).' }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Photo must be smaller than 5 MB.' }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({
        ...prev,
        photo: reader.result,
        photoFileName: file.name,
      }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.photo;
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setFormData((prev) => ({ ...prev, photo: null, photoFileName: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        signature: 'Please select a valid image file (JPG, PNG, WebP).',
      }));
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, signature: 'Signature must be smaller than 3 MB.' }));
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const cleaned = await removeSignatureBackground(reader.result);
        setFormData((prev) => ({
          ...prev,
          signature: cleaned,
          signatureFileName: file.name,
        }));
      } catch {
        setFormData((prev) => ({
          ...prev,
          signature: reader.result,
          signatureFileName: file.name,
        }));
      }
      setErrors((prev) => {
        const next = { ...prev };
        delete next.signature;
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSignature = () => {
    setFormData((prev) => ({ ...prev, signature: null, signatureFileName: '' }));
    if (signatureInputRef.current) signatureInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, fieldErrors } = validateEmployee(
      formData,
      existingIds,
      isEditing ? initialData.id : null
    );

    if (!valid) {
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3.5 py-2 border rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
      errors[field]
        ? 'border-red-400 bg-red-50/40'
        : 'border-gray-300 bg-white hover:border-gray-400'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Photo Upload Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <div className="w-20 h-24 rounded-lg border-2 border-primary-600 bg-white overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
          {formData.photo ? (
            <img
              src={formData.photo}
              alt="Employee preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <User size={32} className="text-gray-300" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800">Employee Photograph</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Passport-size portrait photo (JPG, PNG, or WebP, max 5 MB).
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
              id="employee-photo-upload"
            />
            <label
              htmlFor="employee-photo-upload"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors"
            >
              <Upload size={14} />
              {formData.photo ? 'Change Photo' : 'Upload Photo'}
            </label>
            {formData.photo && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={14} />
                Remove
              </button>
            )}
            {formData.photoFileName && (
              <span className="text-xs text-gray-400 truncate max-w-[180px]">
                {formData.photoFileName}
              </span>
            )}
          </div>
          {errors.photo && (
            <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.photo}
            </p>
          )}
        </div>
      </div>

      {/* Signature Upload Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <div className="w-36 h-14 rounded-lg border border-gray-300 bg-white overflow-hidden flex items-center justify-center shrink-0 px-2">
          {formData.signature ? (
            <img
              src={formData.signature}
              alt="Signature preview"
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <div className="flex items-center gap-1.5 text-gray-300 text-xs">
              <PenTool size={16} />
              <span>No sign</span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800">Employee Signature</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Appears below the photograph on the front of the ID card (JPG, PNG, or WebP).
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            <input
              ref={signatureInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleSignatureUpload}
              className="hidden"
              id="employee-signature-upload"
            />
            <label
              htmlFor="employee-signature-upload"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors"
            >
              <Upload size={14} />
              {formData.signature ? 'Change Sign' : 'Upload Sign'}
            </label>
            {formData.signature && (
              <button
                type="button"
                onClick={handleRemoveSignature}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={14} />
                Remove
              </button>
            )}
            {formData.signatureFileName && (
              <span className="text-xs text-gray-400 truncate max-w-[180px]">
                {formData.signatureFileName}
              </span>
            )}
          </div>
          {errors.signature && (
            <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.signature}
            </p>
          )}
        </div>
      </div>

      {/* Form Fields Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Employee ID */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Employee ID <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.id}
            onChange={handleChange('id')}
            placeholder="e.g. RPO-RNC-008"
            className={inputClass('id')}
          />
          {errors.id && <p className="text-xs text-red-600 mt-1">{errors.id}</p>}
        </div>

        {/* Blood Group */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Blood Group <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.bloodGroup}
            onChange={handleChange('bloodGroup')}
            className={inputClass('bloodGroup')}
          >
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
          {errors.bloodGroup && (
            <p className="text-xs text-red-600 mt-1">{errors.bloodGroup}</p>
          )}
        </div>

        {/* Name (Hindi) */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            नाम (Hindi Name) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.nameHindi}
            onChange={handleChange('nameHindi')}
            placeholder="e.g. राहुल कुमार"
            className={`${inputClass('nameHindi')} font-hindi`}
          />
          {errors.nameHindi && (
            <p className="text-xs text-red-600 mt-1">{errors.nameHindi}</p>
          )}
        </div>

        {/* Name (English) */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Name (English) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={handleChange('name')}
            placeholder="e.g. Rahul Kumar"
            className={inputClass('name')}
          />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
        </div>

        {/* Designation (English) — auto-selects Hindi Pad */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Designation (English) <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.designation}
            onChange={(e) => {
              const selectedEnglish = e.target.value;
              const match = DESIGNATIONS.find((d) => d.english === selectedEnglish);
              setFormData((prev) => ({
                ...prev,
                designation: selectedEnglish,
                padHindi: match ? match.hindi : prev.padHindi,
              }));
              if (errors.designation || errors.padHindi) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.designation;
                  if (match) delete next.padHindi;
                  return next;
                });
              }
            }}
            className={inputClass('designation')}
          >
            <option value="">Select designation</option>
            {DESIGNATIONS.map((d) => (
              <option key={d.english} value={d.english}>
                {d.english}
              </option>
            ))}
          </select>
          {errors.designation && (
            <p className="text-xs text-red-600 mt-1">{errors.designation}</p>
          )}
        </div>

        {/* Pad (Hindi Designation) — synced with English Designation */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            पद (Hindi Designation) <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.padHindi}
            onChange={(e) => {
              const selectedHindi = e.target.value;
              const match = DESIGNATIONS.find((d) => d.hindi === selectedHindi);
              setFormData((prev) => ({
                ...prev,
                padHindi: selectedHindi,
                designation: match ? match.english : prev.designation,
              }));
              if (errors.padHindi || errors.designation) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.padHindi;
                  if (match) delete next.designation;
                  return next;
                });
              }
            }}
            className={`${inputClass('padHindi')} font-hindi`}
          >
            <option value="">पद चुनें</option>
            {DESIGNATIONS.map((d) => (
              <option key={d.hindi} value={d.hindi}>
                {d.hindi}
              </option>
            ))}
          </select>
          {errors.padHindi && (
            <p className="text-xs text-red-600 mt-1">{errors.padHindi}</p>
          )}
        </div>

        {/* Date of Issue */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Date of Issue <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.dateOfIssue}
            onChange={handleChange('dateOfIssue')}
            className={inputClass('dateOfIssue')}
          />
          {errors.dateOfIssue && (
            <p className="text-xs text-red-600 mt-1">{errors.dateOfIssue}</p>
          )}
        </div>

        {/* Valid Upto */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Validity Date (Valid Upto) <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.validUpto}
            onChange={handleChange('validUpto')}
            className={inputClass('validUpto')}
          />
          {errors.validUpto && (
            <p className="text-xs text-red-600 mt-1">{errors.validUpto}</p>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {submitting
            ? 'Saving...'
            : isEditing
            ? 'Update Employee'
            : 'Save Employee'}
        </button>
      </div>
    </form>
  );
}

