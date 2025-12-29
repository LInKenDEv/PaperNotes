import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Appbar, Switch, Text, useTheme, List, Portal, Dialog, Button, TextInput, Divider, Surface } from 'react-native-paper';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { isBiometricAuthAvailable, enableAppLock, disableAppLock, isAppLockEnabled } from '../utils/lock';
import { useThemeStore } from '../store';

const SettingsScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const { isDarkMode, toggleTheme } = useThemeStore();
  const [biometricAuthAvailable, setBiometricAuthAvailable] = useState(false);
  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Animation values
  const fadeIn = useSharedValue(0);

  useEffect(() => {
    checkBiometricAuthAvailability();
    checkAppLockStatus();
    
    // Fade in animation
    fadeIn.value = withTiming(1, { duration: 400 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeIn.value,
    };
  });

  const checkBiometricAuthAvailability = async () => {
    const available = await isBiometricAuthAvailable();
    setBiometricAuthAvailable(available);
  };

  const checkAppLockStatus = async () => {
    const enabled = await isAppLockEnabled();
    setAppLockEnabled(enabled);
  };

  const handleAppLockToggle = async (value: boolean) => {
    if (value) {
      setShowPinDialog(true);
    } else {
      const success = await disableAppLock();
      if (success) {
        setAppLockEnabled(false);
      }
    }
  };

  const handleThemeToggle = () => {
    toggleTheme();
  };

  const handleSetPin = async () => {
    if (pin !== confirmPin) {
      setPinError('PINs do not match');
      return;
    }

    if (pin.length < 4) {
      setPinError('PIN must be at least 4 digits');
      return;
    }

    const success = await enableAppLock(pin);
    if (success) {
      setAppLockEnabled(true);
      setShowPinDialog(false);
      setPin('');
      setConfirmPin('');
      setPinError('');
    } else {
      setPinError('Failed to set PIN. Please try again.');
    }
  };

  const handleCancelPin = () => {
    setShowPinDialog(false);
    setPin('');
    setConfirmPin('');
    setPinError('');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header 
        mode="center-aligned" 
        elevated={true}
        style={{ backgroundColor: theme.colors.surface }}
      >
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Settings" />
      </Appbar.Header>

      <Animated.ScrollView 
        style={[styles.scrollView, animatedStyle]} 
        showsVerticalScrollIndicator={false}
      >
        {/* Appearance Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Subheader style={styles.sectionHeader}>Appearance</List.Subheader>
          
          <List.Item
            title="Dark Theme"
            description={isDarkMode ? "Dark mode is enabled" : "Light mode is enabled"}
            left={props => <List.Icon {...props} icon={isDarkMode ? "weather-night" : "weather-sunny"} color={theme.colors.primary} />}
            right={() => (
              <Switch
                value={isDarkMode}
                onValueChange={handleThemeToggle}
                color={theme.colors.primary}
              />
            )}
            style={styles.listItem}
          />
        </Surface>

        {/* Security Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Subheader style={styles.sectionHeader}>Security</List.Subheader>
          
          <List.Item
            title="App Lock"
            description="Protect your notes with biometric authentication or PIN"
            left={props => <List.Icon {...props} icon="lock-outline" color={theme.colors.primary} />}
            right={() => (
              <Switch
                value={appLockEnabled}
                onValueChange={handleAppLockToggle}
                disabled={!biometricAuthAvailable && appLockEnabled}
                color={theme.colors.primary}
              />
            )}
            style={styles.listItem}
          />
          
          {biometricAuthAvailable && (
            <>
              <Divider />
              <List.Item
                title="Biometric Authentication"
                description="Unlock with fingerprint or face recognition"
                left={props => <List.Icon {...props} icon="fingerprint" color={theme.colors.secondary} />}
                right={() => (
                  <View style={styles.badge}>
                    <Text variant="labelSmall" style={{ color: theme.colors.primary }}>
                      Available
                    </Text>
                  </View>
                )}
                style={styles.listItem}
              />
            </>
          )}
        </Surface>

        {/* About Section */}
        <Surface style={[styles.section, { backgroundColor: theme.colors.surface }]} elevation={1}>
          <List.Subheader style={styles.sectionHeader}>About</List.Subheader>
          
          <List.Item
            title="Version"
            description="1.0.0"
            left={props => <List.Icon {...props} icon="information-outline" color={theme.colors.primary} />}
            style={styles.listItem}
          />
          
          <Divider />
          
          <List.Item
            title="Privacy"
            description="Your notes are stored locally on your device"
            left={props => <List.Icon {...props} icon="shield-check-outline" color={theme.colors.secondary} />}
            style={styles.listItem}
          />
          
          <Divider />
          
          <List.Item
            title="Open Source"
            description="Built with React Native & Expo"
            left={props => <List.Icon {...props} icon="code-tags" color={theme.colors.tertiary} />}
            style={styles.listItem}
          />
        </Surface>

        <View style={styles.footer}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
            Made with ❤️ for note-taking
          </Text>
        </View>
      </Animated.ScrollView>

      {/* PIN Setup Dialog */}
      <Portal>
        <Dialog 
          visible={showPinDialog} 
          onDismiss={handleCancelPin}
          style={styles.dialog}
        >
          <Dialog.Title>Set PIN</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium" style={{ marginBottom: 16, color: theme.colors.onSurfaceVariant }}>
              Create a PIN to secure your notes
            </Text>
            <TextInput
              label="Enter PIN"
              value={pin}
              onChangeText={setPin}
              secureTextEntry={true}
              mode="outlined"
              error={!!pinError}
              keyboardType="number-pad"
              maxLength={6}
              style={styles.input}
            />
            <TextInput
              label="Confirm PIN"
              value={confirmPin}
              onChangeText={setConfirmPin}
              secureTextEntry={true}
              mode="outlined"
              error={!!pinError}
              keyboardType="number-pad"
              maxLength={6}
              style={styles.input}
            />
            {pinError ? (
              <Text variant="bodySmall" style={[styles.errorText, { color: theme.colors.error }]}>
                {pinError}
              </Text>
            ) : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={handleCancelPin}>Cancel</Button>
            <Button mode="contained" onPress={handleSetPin}>Set PIN</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
    }),
  },
  sectionHeader: {
    fontWeight: '600',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listItem: {
    paddingVertical: 8,
  },
  badge: {
    backgroundColor: 'rgba(103, 80, 164, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  footer: {
    padding: 32,
    alignItems: 'center',
  },
  dialog: {
    borderRadius: 24,
  },
  input: {
    marginBottom: 12,
  },
  errorText: {
    marginTop: 4,
  },
});

export default SettingsScreen;
