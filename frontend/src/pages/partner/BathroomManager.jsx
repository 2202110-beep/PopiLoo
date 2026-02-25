import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  getBathroom, createBathroom, updateBathroom,
  uploadBathroomPhoto, deleteBathroomPhoto,
} from '../../api/partner.js';
import { Button, Card, Input, Spinner } from '../../components/common/index.jsx';
import { colors, radius, shadow } from '../../theme/index.js';

const AMENITIES = [
  { key: 'papel', label: 'Papel', icon: '🧻' },
  { key: 'agua_caliente', label: 'Agua caliente', icon: '💧' },
  { key: 'accesible', label: 'Accesible', icon: '♿' },
  { key: 'cambiador', label: 'Cambiador', icon: '👶' },
  { key: 'ac', label: 'A/C', icon: '❄️' },
  { key: 'jabon', label: 'Jabón', icon: '🪥' },
  { key: 'bote_basura', label: 'Bote de basura', icon: '🗑️' },
  { key: 'llave_empleado', label: 'Llave con empleado', icon: '🔒' },
];

const GENDER_OPTIONS = [
  { value: 'mixed', label: 'Mixto' },
  { value: 'male', label: 'Hombres' },
  { value: 'female', label: 'Mujeres' },
  { value: 'all', label: 'Todos' },
];

export default function BathroomManager() {
  const [bathroom, setBathroom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    is_active: false,
    price: '',
    description: '',
    floor: '',
    gender: 'mixed',
    amenities: {},
  });

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getBathroom();
        setBathroom(data);
        setForm({
          is_active: data.is_active ?? false,
          price: data.price ?? '',
          description: data.description ?? '',
          floor: data.floor ?? '',
          gender: data.gender ?? 'mixed',
          amenities: data.amenities ?? {},
        });
      } catch {
        // No bathroom yet, will create on save
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleFormChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const toggleActive = () => {
    setForm((prev) => ({ ...prev, is_active: !prev.is_active }));
  };

  const toggleAmenity = (key) => {
    setForm((prev) => ({
      ...prev,
      amenities: { ...prev.amenities, [key]: !prev.amenities[key] },
    }));
  };

  const handleSave = async () => {
    if (!form.price || parseFloat(form.price) < 0) {
      toast.error('El precio debe ser un número válido');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        is_active: form.is_active,
        price: parseFloat(form.price),
        description: form.description,
        floor: form.floor,
        gender: form.gender,
        amenities: form.amenities,
      };
      if (bathroom?.id) {
        const updated = await updateBathroom(bathroom.id, payload);
        setBathroom(updated);
      } else {
        const created = await createBathroom(payload);
        setBathroom(created);
      }
      toast.success('Baño actualizado exitosamente');
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Error al guardar los cambios');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (files) => {
    if (!bathroom?.id) {
      toast.error('Primero guarda los datos del baño');
      return;
    }
    const existing = bathroom?.photos?.length || 0;
    if (existing >= 5) {
      toast.error('Máximo 5 fotos permitidas');
      return;
    }
    const allowed = Math.min(files.length, 5 - existing);
    setUploading(true);
    try {
      for (let i = 0; i < allowed; i++) {
        const fd = new FormData();
        fd.append('photo', files[i]);
        const res = await uploadBathroomPhoto(bathroom.id, fd);
        setBathroom((prev) => ({
          ...prev,
          photos: [...(prev.photos || []), res],
        }));
      }
      toast.success('Foto(s) subida(s) correctamente');
    } catch {
      toast.error('Error al subir la foto');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId) => {
    try {
      await deleteBathroomPhoto(photoId);
      setBathroom((prev) => ({
        ...prev,
        photos: prev.photos.filter((p) => p.id !== photoId),
      }));
      toast.success('Foto eliminada');
    } catch {
      toast.error('Error al eliminar la foto');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    if (files.length > 0) handlePhotoUpload(files);
  };

  const sectionTitleStyle = {
    fontSize: '16px',
    fontWeight: 700,
    color: colors.textPrimary,
    margin: '0 0 16px 0',
    paddingBottom: '12px',
    borderBottom: `1px solid ${colors.border}`,
  };

  const toggleContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px',
    background: form.is_active ? '#dcfce7' : '#f8fafc',
    borderRadius: radius.md,
    border: `2px solid ${form.is_active ? '#86efac' : colors.border}`,
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  };

  const toggleSwitchStyle = {
    width: '52px',
    height: '28px',
    background: form.is_active ? colors.success : '#cbd5e1',
    borderRadius: '14px',
    position: 'relative',
    transition: 'background 0.2s ease',
    cursor: 'pointer',
    flexShrink: 0,
  };

  const toggleKnobStyle = {
    position: 'absolute',
    top: '3px',
    left: form.is_active ? '27px' : '3px',
    width: '22px',
    height: '22px',
    background: colors.white,
    borderRadius: '50%',
    boxShadow: shadow.sm,
    transition: 'left 0.2s ease',
  };

  const amenitiesGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '10px',
  };

  const getAmenityChipStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 14px',
    borderRadius: radius.md,
    border: `2px solid ${active ? colors.primary : colors.border}`,
    background: active ? `${colors.primary}10` : colors.white,
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: active ? 600 : 400,
    color: active ? colors.primary : colors.textSecondary,
    transition: 'all 0.15s ease',
    userSelect: 'none',
  });

  const dropZoneStyle = {
    border: `2px dashed ${dragOver ? colors.primary : colors.border}`,
    borderRadius: radius.lg,
    padding: '32px',
    textAlign: 'center',
    background: dragOver ? `${colors.primary}06` : '#fafbfc',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    marginBottom: '16px',
  };

  const photoGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
    gap: '10px',
    marginTop: '12px',
  };

  const photoItemStyle = {
    position: 'relative',
    borderRadius: radius.md,
    overflow: 'hidden',
    aspectRatio: '1',
    border: `1px solid ${colors.border}`,
  };

  const photoDeleteBtnStyle = {
    position: 'absolute',
    top: '4px',
    right: '4px',
    width: '24px',
    height: '24px',
    background: 'rgba(185,28,28,0.85)',
    border: 'none',
    borderRadius: '50%',
    color: colors.white,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 700,
  };

  const genderBtnStyle = (selected) => ({
    flex: 1,
    padding: '8px',
    border: `1.5px solid ${selected ? colors.primary : colors.border}`,
    borderRadius: radius.md,
    background: selected ? `${colors.primary}10` : colors.white,
    color: selected ? colors.primary : colors.textSecondary,
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: selected ? 700 : 400,
    transition: 'all 0.15s ease',
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: colors.textPrimary }}>
          🚽 Gestión de Baño
        </h1>
        <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: colors.textSecondary }}>
          Configura tu baño, sube fotos y gestiona los amenidades
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Status & Price */}
        <Card>
          <h2 style={sectionTitleStyle}>Estado y Precio</h2>
          <div
            style={toggleContainerStyle}
            onClick={toggleActive}
          >
            <div>
              <p style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: form.is_active ? colors.success : colors.textSecondary }}>
                {form.is_active ? '✅ Baño activo' : '⏸️ Baño inactivo'}
              </p>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: colors.textMuted }}>
                {form.is_active ? 'Los clientes pueden encontrar y usar tu baño' : 'Tu baño no aparece en la app'}
              </p>
            </div>
            <div style={toggleSwitchStyle}>
              <div style={toggleKnobStyle} />
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <Input
              label="Precio por uso (MXN)"
              type="number"
              value={form.price}
              onChange={handleFormChange('price')}
              placeholder="Ej. 15.00"
              iconLeft="$"
              helper="Precio que el cliente paga por usar el baño"
              min="0"
              step="0.50"
            />
          </div>
        </Card>

        {/* Photos */}
        <Card>
          <h2 style={sectionTitleStyle}>
            Fotos del baño <span style={{ fontWeight: 400, fontSize: '13px', color: colors.textMuted }}>({bathroom?.photos?.length || 0}/5)</span>
          </h2>

          {(bathroom?.photos?.length || 0) < 5 && (
            <div
              style={dropZoneStyle}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => handlePhotoUpload(Array.from(e.target.files))}
              />
              {uploading ? (
                <Spinner size="md" />
              ) : (
                <>
                  <span style={{ fontSize: '36px', display: 'block', marginBottom: '8px' }}>📷</span>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: colors.textSecondary }}>
                    Arrastra fotos aquí o haz clic para seleccionar
                  </p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: colors.textMuted }}>
                    JPG, PNG · Máximo {5 - (bathroom?.photos?.length || 0)} foto(s) más
                  </p>
                </>
              )}
            </div>
          )}

          {bathroom?.photos?.length > 0 && (
            <div style={photoGridStyle}>
              {bathroom.photos.map((photo) => (
                <div key={photo.id} style={photoItemStyle}>
                  <img
                    src={photo.url || photo.photo}
                    alt="Baño"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <button
                    style={photoDeleteBtnStyle}
                    onClick={() => handleDeletePhoto(photo.id)}
                    title="Eliminar foto"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Details */}
        <Card>
          <h2 style={sectionTitleStyle}>Detalles del baño</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input
              label="Descripción"
              value={form.description}
              onChange={handleFormChange('description')}
              placeholder="Describe tu baño: limpieza, acceso, horarios..."
              helper="Ayuda a los usuarios a saber qué esperar"
            />
            <Input
              label="Piso / Ubicación dentro del negocio"
              value={form.floor}
              onChange={handleFormChange('floor')}
              placeholder="Ej. Planta baja, primer piso, al fondo a la derecha"
            />

            <div>
              <label style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary, display: 'block', marginBottom: '8px' }}>
                Género
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {GENDER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    style={genderBtnStyle(form.gender === opt.value)}
                    onClick={() => setForm((prev) => ({ ...prev, gender: opt.value }))}
                    type="button"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Amenities */}
        <Card>
          <h2 style={sectionTitleStyle}>Amenidades</h2>
          <p style={{ margin: '-8px 0 16px 0', fontSize: '13px', color: colors.textSecondary }}>
            Selecciona las comodidades que ofrece tu baño
          </p>
          <div style={amenitiesGridStyle}>
            {AMENITIES.map((amenity) => (
              <div
                key={amenity.key}
                style={getAmenityChipStyle(!!form.amenities[amenity.key])}
                onClick={() => toggleAmenity(amenity.key)}
              >
                <span style={{ fontSize: '18px' }}>{amenity.icon}</span>
                <span>{amenity.label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Save */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingBottom: '24px' }}>
          <Button variant="ghost" onClick={() => window.location.reload()}>
            Descartar cambios
          </Button>
          <Button variant="primary" loading={saving} onClick={handleSave} size="lg">
            💾 Guardar cambios
          </Button>
        </div>
      </div>
    </div>
  );
}
