import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, Spacing, FontSize, BorderRadius } from '../../config/theme';
import { Button, Input } from '../../components';
import { RootStackParamList } from '../navigation/RootNavigator';
import { API_BASE_URL } from '../../services/api';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ForgotPassword'>;

const ForgotPasswordScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [step, setStep] = useState<'email' | 'reset'>('email'); // Step 1: Enter email, Step 2: Reset password
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateEmail = () => {
    if (!email.trim()) {
      setErrors({ email: 'Email is required' });
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setErrors({ email: 'Invalid email format' });
      return false;
    }
    return true;
  };

  const validatePasswordReset = () => {
    const newErrors: Record<string, string> = {};

    if (!verificationCode.trim()) {
      newErrors.verificationCode = 'Verification code is required';
    }

    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendCode = async () => {
    if (!validateEmail()) return;

    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase() }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Error', data.error || 'Failed to send reset code');
        return;
      }

      setErrors({});
      setStep('reset');
      Alert.alert(
        'Success',
        'Check your email for the reset code. For demo purposes, use "123456"'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send reset code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!validatePasswordReset()) return;

    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.toLowerCase(),
          code: verificationCode,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Error', data.error || 'Failed to reset password');
        return;
      }

      Alert.alert(
        'Success',
        'Your password has been reset successfully. You can now login with your new password.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to reset password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.closeButton}
            >
              <Icon name="arrow-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>
              {step === 'email'
                ? 'Enter your email to receive a reset code'
                : 'Enter the code and your new password'}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {step === 'email' ? (
              <>
                <View style={styles.iconContainer}>
                  <Icon name="mail-outline" size={48} color={Colors.primary} />
                </View>

                <Input
                  label="Email Address"
                  placeholder="john@example.com"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  error={errors.email}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!isLoading}
                  testID="forgot-email"
                />

                <Button
                  title="Send Reset Code"
                  onPress={handleSendCode}
                  loading={isLoading}
                  size="large"
                  testID="forgot-send-code"
                />
              </>
            ) : (
              <>
                <View style={styles.iconContainer}>
                  <Icon name="lock-closed-outline" size={48} color={Colors.primary} />
                </View>

                <Input
                  label="Verification Code"
                  placeholder="Enter code from your email"
                  value={verificationCode}
                  onChangeText={(text) => {
                    setVerificationCode(text);
                    setErrors((prev) => ({ ...prev, verificationCode: '' }));
                  }}
                  error={errors.verificationCode}
                  editable={!isLoading}
                  testID="forgot-code"
                />

                <Input
                  label="New Password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChangeText={(text) => {
                    setNewPassword(text);
                    setErrors((prev) => ({ ...prev, newPassword: '' }));
                  }}
                  error={errors.newPassword}
                  secureTextEntry
                  editable={!isLoading}
                  testID="forgot-new-password"
                />

                <Input
                  label="Confirm Password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  error={errors.confirmPassword}
                  secureTextEntry
                  editable={!isLoading}
                  testID="forgot-confirm-password"
                />

                <Button
                  title="Reset Password"
                  onPress={handleResetPassword}
                  loading={isLoading}
                  size="large"
                  testID="forgot-reset"
                />

                <TouchableOpacity
                  onPress={() => {
                    setStep('email');
                    setVerificationCode('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setErrors({});
                  }}
                  disabled={isLoading}
                >
                  <Text style={styles.backLink}>Back to email entry</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Demo Note */}
          {step === 'reset' && (
            <View style={styles.demoNote}>
              <Icon name="information-circle" size={20} color={Colors.info} />
              <Text style={styles.demoNoteText}>
                For demo: Use verification code "123456"
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.md,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  closeButton: {
    alignSelf: 'flex-start',
    padding: Spacing.xs,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.md,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  form: {
    marginBottom: Spacing.lg,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  backLink: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  demoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  demoNoteText: {
    fontSize: FontSize.sm,
    color: Colors.info,
    flex: 1,
  },
});

export default ForgotPasswordScreen;
