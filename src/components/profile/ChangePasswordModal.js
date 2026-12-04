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

export function ChangePasswordModal({ visible, onSubmit, onClose }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError('');
    }
  }, [visible]);

  const handleSubmit = async () => {
    setError('');
    setSaving(true);
    try {
      await onSubmit({ currentPassword, newPassword, confirmPassword });
      onClose();
    } catch (err) {
      setError(err?.message || 'Đổi mật khẩu thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={profileStyles.modalBackdrop}>
        <View style={profileStyles.modalCard} testID="change-password-modal">
          <Text style={profileStyles.modalTitle}>Đổi Mật Khẩu</Text>

          {error ? (
            <View testID="change-password-error" style={profileStyles.errorBanner}>
              <Text style={profileStyles.errorBannerText}>{error}</Text>
            </View>
          ) : null}

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Mật khẩu hiện tại</Text>
            <TextInput
              testID="input-current-password"
              style={commonStyles.input}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textLight}
              secureTextEntry
            />
          </View>

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Mật khẩu mới</Text>
            <TextInput
              testID="input-new-password"
              style={commonStyles.input}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Tối thiểu 6 ký tự"
              placeholderTextColor={COLORS.textLight}
              secureTextEntry
            />
          </View>

          <View style={commonStyles.inputGroup}>
            <Text style={commonStyles.inputLabel}>Xác nhận mật khẩu mới</Text>
            <TextInput
              testID="input-confirm-password"
              style={commonStyles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Nhập lại mật khẩu mới"
              placeholderTextColor={COLORS.textLight}
              secureTextEntry
            />
          </View>

          <View style={profileStyles.modalActionsRow}>
            <TouchableOpacity
              testID="btn-password-cancel"
              style={profileStyles.modalCancelBtn}
              onPress={onClose}
              disabled={saving}
            >
              <Text style={profileStyles.modalCancelBtnText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="btn-password-save"
              style={profileStyles.modalConfirmBtn}
              onPress={handleSubmit}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={profileStyles.modalConfirmBtnText}>Đổi Mật Khẩu</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
