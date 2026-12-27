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

export function AccountEditModal({ visible, user, onSave, onClose }) {
  const { colors } = useTheme();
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
        <View
          style={[
            profileStyles.modalCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          testID="account-edit-modal"
        >
          <Text style={[profileStyles.modalTitle, { color: colors.text }]}>
            Cập Nhật Thông Tin Tài Khoản
          </Text>

          {error ? (
            <View
              testID="account-edit-error"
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
              Họ và tên
            </Text>
            <TextInput
              testID="input-account-fullname"
              style={[
                commonStyles.input,
                {
                  backgroundColor: colors.cardMuted,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={fullName}
              onChangeText={setFullName}
              placeholder="VD: Nguyễn Văn A"
              placeholderTextColor={colors.textLight}
            />
          </View>

          <View style={commonStyles.inputGroup}>
            <Text
              style={[
                commonStyles.inputLabel,
                { color: colors.textSecondary },
              ]}
            >
              Email
            </Text>
            <TextInput
              testID="input-account-email"
              style={[
                commonStyles.input,
                {
                  backgroundColor: colors.cardMuted,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={email}
              onChangeText={setEmail}
              placeholder="VD: user@nutrilen.app"
              placeholderTextColor={colors.textLight}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={profileStyles.modalActionsRow}>
            <TouchableOpacity
              testID="btn-account-cancel"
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
              testID="btn-account-save"
              style={[
                profileStyles.modalConfirmBtn,
                { backgroundColor: colors.surfaceInverse },
              ]}
              onPress={handleSave}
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
                  Lưu Thông Tin
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
