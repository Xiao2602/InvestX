'use client';

import React, { useState, useEffect } from 'react';
import { User, Shield, Image as ImageIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import apiClient from '@/lib/api.client';
import styles from './profile.module.css';
import { useMarket } from '@/context/MarketContext';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  
  // Forms state
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status state
  const [infoStatus, setInfoStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [avatarStatus, setAvatarStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [pwdStatus, setPwdStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiClient.get('/user/profile');
        const data = response.data;
        setProfile(data);
        setUsername(data.username || '');
        setEmail(data.email || '');
        setPreferredCurrency(data.preferredCurrency || 'USD');
        setAvatarUrl(data.avatarUrl || '');
      } catch (error) {
        console.error('Failed to fetch profile', error);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdateInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setInfoStatus(null);
    try {
      await apiClient.put('/user/profile', { username, email, preferredCurrency });
      setInfoStatus({ type: 'success', message: 'Profile information updated successfully.' });
      // Trigger a page reload to update the header layout context
      setTimeout(() => window.location.reload(), 1000);
    } catch (error: any) {
      setInfoStatus({ type: 'error', message: error.response?.data?.error || 'Update failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateAvatar = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAvatarStatus(null);
    try {
      await apiClient.put('/user/avatar', { avatarUrl });
      setAvatarStatus({ type: 'success', message: 'Avatar updated successfully.' });
      // Trigger a page reload to update the header layout context
      setTimeout(() => window.location.reload(), 1000);
    } catch (error: any) {
      setAvatarStatus({ type: 'error', message: error.response?.data?.error || 'Update failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdStatus(null);

    if (newPassword !== confirmPassword) {
      setPwdStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setIsLoading(true);
    try {
      await apiClient.put('/user/change-password', { oldPassword, newPassword });
      setPwdStatus({ type: 'success', message: 'Password changed successfully.' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      setPwdStatus({ type: 'error', message: error.response?.data?.error || 'Password change failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!profile) return <div className={styles.container}>Loading profile...</div>;

  return (
    <div className={styles.container}>
      <div>
        <h1 className={styles.title}>Profile Settings</h1>
        <p className={styles.subtitle}>Manage your account details and security preferences.</p>
      </div>

      {/* Personal Info Section */}
      <Card glass>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <User size={20} /> Personal Information
          </h2>
          {infoStatus && (
            <div className={infoStatus.type === 'success' ? styles.successMessage : styles.errorMessage}>
              {infoStatus.message}
            </div>
          )}
          <form onSubmit={handleUpdateInfo} className={styles.section}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                className={styles.input} 
                required 
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Email Address</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className={styles.input} 
                required 
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Preferred Currency</label>
              <select 
                value={preferredCurrency} 
                onChange={(e) => setPreferredCurrency(e.target.value)} 
                className={styles.input}
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Changing your currency will automatically convert your cash balance and display values.</p>
            </div>
            <button type="submit" className={styles.button} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </Card>

      {/* Avatar Management Section */}
      <Card glass>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <ImageIcon size={20} /> Avatar
          </h2>
          {avatarStatus && (
            <div className={avatarStatus.type === 'success' ? styles.successMessage : styles.errorMessage}>
              {avatarStatus.message}
            </div>
          )}
          <form onSubmit={handleUpdateAvatar} className={styles.section}>
            <div className={styles.avatarContainer}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="Preview" className={styles.avatarPreview} onError={(e) => (e.currentTarget.src = '')} />
              ) : (
                <div className={styles.avatarFallback}>{username ? username[0].toUpperCase() : 'U'}</div>
              )}
              <div className={styles.formGroup} style={{ flex: 1 }}>
                <label className={styles.label}>Image URL</label>
                <input 
                  type="url" 
                  value={avatarUrl} 
                  onChange={(e) => setAvatarUrl(e.target.value)} 
                  className={styles.input} 
                  placeholder="https://example.com/avatar.jpg"
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Provide a direct link to an image file to use as your avatar.</p>
              </div>
            </div>
            <button type="submit" className={styles.button} disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Avatar'}
            </button>
          </form>
        </div>
      </Card>

      {/* Security Section */}
      <Card glass>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <Shield size={20} /> Security
          </h2>
          {pwdStatus && (
            <div className={pwdStatus.type === 'success' ? styles.successMessage : styles.errorMessage}>
              {pwdStatus.message}
            </div>
          )}
          <form onSubmit={handleChangePassword} className={styles.section}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Current Password</label>
              <input 
                type="password" 
                value={oldPassword} 
                onChange={(e) => setOldPassword(e.target.value)} 
                className={styles.input} 
                required 
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>New Password</label>
              <input 
                type="password" 
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)} 
                className={styles.input} 
                required 
                minLength={6}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Confirm New Password</label>
              <input 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                className={styles.input} 
                required 
                minLength={6}
              />
            </div>
            <button type="submit" className={styles.button} disabled={isLoading}>
              {isLoading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
