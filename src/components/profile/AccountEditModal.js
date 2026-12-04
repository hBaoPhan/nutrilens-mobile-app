import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { profileStyles } from '../../styles/profile.styles';
import { commonStyles } from '../../styles/common.styles';
import { COLORS } from '../../styles/theme';

export function AccountEditModal({ visible, user, onSave, onClose }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible && user) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
      setError('');
    }
  }, [visible, user]);

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      await onSave({ fullName, email });
      onClose();
    } catch (err) {
      setError(err?.message || 'Cập nhật thông tin tài khoản thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={profileStyles.modalBackdrop}>
        <View style={profileStyles.modalCard} testID="account-edit-modal">
          <Text style={profileStyles.modalTitle}>Cập Nhật Thông Tin Tài Khoản</Text>

          {error ? (
            <View testID="account-edit-error" style={profileStyles.errorBanner}>
              <Text style={profileStyles.errorBannerText}>{error}</Text>
            </View>
          ) : null}

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Họ và tên</Text>
            <TextInput
              testID="input-account-fullname"
              style={commonStyles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="VD: Nguyễn Văn A"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Email</Text>
            <TextInput
              testID="input-account-email"
              style={commonStyles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="VD: user@nutrilen.app"
              placeholderTextColor={COLORS.textLight}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={profileStyles.modalActionsRow}>
            <TouchableOpacity
              testID="btn-account-cancel"
              style={profileStyles.modalCancelBtn}
              onPress={onClose}
              disabled={saving}
            >
              <Text style={profileStyles.modalCancelBtnText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="btn-account-save"
              style={profileStyles.modalConfirmBtn}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={profileStyles.modalConfirmBtnText}>Lưu Thông Tin</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
