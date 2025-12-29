import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

// Key for storing the lock status
const LOCK_STATUS_KEY = 'app_lock_enabled';
const LOCK_PIN_KEY = 'app_lock_pin';

// Check if biometric authentication is available
export const isBiometricAuthAvailable = async (): Promise<boolean> => {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return compatible && enrolled;
};

// Enable app lock with a PIN
export const enableAppLock = async (pin: string): Promise<boolean> => {
  try {
    // Store the PIN securely
    await SecureStore.setItemAsync(LOCK_PIN_KEY, pin);
    // Set lock status to enabled
    await SecureStore.setItemAsync(LOCK_STATUS_KEY, 'true');
    return true;
  } catch (error) {
    console.error('Error enabling app lock:', error);
    return false;
  }
};

// Disable app lock
export const disableAppLock = async (): Promise<boolean> => {
  try {
    // Remove the stored PIN
    await SecureStore.deleteItemAsync(LOCK_PIN_KEY);
    // Set lock status to disabled
    await SecureStore.setItemAsync(LOCK_STATUS_KEY, 'false');
    return true;
  } catch (error) {
    console.error('Error disabling app lock:', error);
    return false;
  }
};

// Check if app lock is enabled
export const isAppLockEnabled = async (): Promise<boolean> => {
  try {
    const status = await SecureStore.getItemAsync(LOCK_STATUS_KEY);
    return status === 'true';
  } catch (error) {
    console.error('Error checking app lock status:', error);
    return false;
  }
};

// Authenticate using PIN
export const authenticateWithPin = async (pin: string): Promise<boolean> => {
  try {
    const storedPin = await SecureStore.getItemAsync(LOCK_PIN_KEY);
    return storedPin === pin;
  } catch (error) {
    console.error('Error authenticating with PIN:', error);
    return false;
  }
};

// Authenticate using biometrics
export const authenticateWithBiometrics = async (): Promise<boolean> => {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to unlock PaperNotes',
      fallbackLabel: 'Enter PIN',
      cancelLabel: 'Cancel',
    });
    
    return result.success;
  } catch (error) {
    console.error('Error authenticating with biometrics:', error);
    return false;
  }
};

// Authenticate using either biometrics or PIN
export const authenticateAppAccess = async (): Promise<boolean> => {
  const biometricAvailable = await isBiometricAuthAvailable();
  
  if (biometricAvailable) {
    // Try biometric authentication first
    const biometricSuccess = await authenticateWithBiometrics();
    if (biometricSuccess) {
      return true;
    }
  }
  
  // Fallback to PIN authentication
  // This would typically be handled by a PIN input screen in the UI
  return false;
};