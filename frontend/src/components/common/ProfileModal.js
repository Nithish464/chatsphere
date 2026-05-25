import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiCamera, FiEdit2, FiSave, FiX } from 'react-icons/fi';
import { updateProfile } from '../../features/auth/authSlice';
import UserAvatar from '../common/UserAvatar';
import Modal from '../common/Modal';

export default function ProfileModal({ onClose }) {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarData, setAvatarData] = useState(null);
  const fileRef = useRef(null);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
      setAvatarData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    const data = { name, bio };
    if (avatarData) data.avatar = avatarData;
    await dispatch(updateProfile(data));
    onClose();
  };

  return (
    <Modal title="My Profile" onClose={onClose}>
      <div style={styles.avatarSection}>
        <div style={styles.avatarWrap} onClick={() => fileRef.current?.click()}>
          {avatarPreview
            ? <img src={avatarPreview} alt="preview" style={styles.avatarImg} />
            : <UserAvatar user={user} size={80} />
          }
          <div style={styles.avatarOverlay}><FiCamera size={20} color="white" /></div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
        <p style={styles.avatarHint}>Tap to change photo</p>
      </div>

      <div style={styles.form}>
        <div style={styles.field}>
          <label style={styles.label}>Display Name</label>
          <input className="input-base" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Bio</label>
          <textarea
            className="input-base"
            value={bio}
            onChange={e => setBio(e.target.value)}
            placeholder="Write something about yourself..."
            rows={3}
            style={{ resize: 'none' }}
            maxLength={200}
          />
          <span style={styles.charCount}>{bio.length}/200</span>
        </div>

        <div style={styles.infoRow}>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Email</span>
            <span style={styles.infoValue}>{user?.email}</span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Member since</span>
            <span style={styles.infoValue}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</span>
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleSave} disabled={loading || !name.trim()} style={{ width: '100%', height: 44 }}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </Modal>
  );
}

const styles = {
  avatarSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20 },
  avatarWrap: { position: 'relative', cursor: 'pointer', borderRadius: '50%' },
  avatarImg: { width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' },
  avatarOverlay: { position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' },
  avatarHint: { fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: { fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' },
  charCount: { fontSize: '0.75rem', color: 'var(--text-muted)', alignSelf: 'flex-end' },
  infoRow: { background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '12px 14px', display: 'flex', gap: 24 },
  infoItem: { display: 'flex', flexDirection: 'column', gap: 3 },
  infoLabel: { fontSize: '0.75rem', color: 'var(--text-muted)' },
  infoValue: { fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500 },
};
