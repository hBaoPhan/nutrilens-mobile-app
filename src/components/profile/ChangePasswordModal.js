import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { profileStyles } from '../../styles/profile.styles';
import { commonStyles } from '../../styles/common.styles';

export function ChangePasswordModal({ visible, onSubmit, onClose }) {
  const { colors } = useTheme();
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
        <View
          style={[
            profileStyles.modalCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          testID="change-password-modal"
        >
          <Text style={[profileStyles.modalTitle, { color: colors.text }]}>
            Đổi Mật Khẩu
          </Text>

          {error ? (
            <View
              testID="change-password-error"
              style={[
                profileStyles.errorBanner,
                { backgroundColor: colors.dangerLight },
              ]}
            >
              <Text
                style={[
                  profileStyles.errorBannerText,
                  { color: colors.danger },
                ]}
              >
                {error}
              </Text>
            </View>
          ) : null}

          <View style={commonStyles.inputGroup}>
            <Text
              style={[
                commonStyles.inputLabel,
                { color: colors.textSecondary },
              ]}
            >
              Mật khẩu hiện tại
            </Text>
            <TextInput
              testID="input-current-password"
              style={[
                commonStyles.input,
                {
                  backgroundColor: colors.cardMuted,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.textLight}
              secureTextEntry
            />
          </View>

          <View style={commonStyles.inputGroup}>
            <Text
              style={[
                commonStyles.inputLabel,
                { color: colors.textSecondary },
              ]}
            >
              Mật khẩu mới
            </Text>
            <TextInput
              testID="input-new-password"
              style={[
                commonStyles.input,
                {
                  backgroundColor: colors.cardMuted,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Tối thiểu 6 ký tự"
              placeholderTextColor={colors.textLight}
              secureTextEntry
            />
          </View>

          <View style={commonStyles.inputGroup}>
            <Text
              style={[
                commonStyles.inputLabel,
                { color: colors.textSecondary },
              ]}
            >
              Xác nhận mật khẩu mới
            </Text>
            <TextInput
              testID="input-confirm-password"
              style={[
                commonStyles.input,
                {
                  backgroundColor: colors.cardMuted,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Nhập lại mật khẩu mới"
              placeholderTextColor={colors.textLight}
              secureTextEntry
            />
          </View>

          <View style={profileStyles.modalActionsRow}>
            <TouchableOpacity
              testID="btn-password-cancel"
              style={[
                profileStyles.modalCancelBtn,
                { backgroundColor: colors.cardMuted },
              ]}
              onPress={onClose}
              disabled={saving}
            >
              <Text
                style={[
                  profileStyles.modalCancelBtnText,
                  { color: colors.textSecondary },
                ]}
              >
                Hủy
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="btn-password-save"
              style={[
                profileStyles.modalConfirmBtn,
                { backgroundColor: colors.surfaceInverse },
              ]}
              onPress={handleSubmit}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={colors.textInverse} size="small" />
              ) : (
                <Text
                  style={[
                    profileStyles.modalConfirmBtnText,
                    { color: colors.textInverse },
                  ]}
                >
                  Đổi Mật Khẩu
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
