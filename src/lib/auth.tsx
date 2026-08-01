import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { useSegments, Redirect } from "expo-router";
import React, { useEffect, useState, type PropsWithChildren } from "react";
import { AppState, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { KeyRound, LockKeyhole } from "lucide-react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";

export type LockMode = "biometrics" | "pin";
const MODE_KEY = "trackes.lock.mode";
const PIN_KEY = "trackes.lock.pin";

type AuthContextValue = {
  mode: LockMode | null;
  isReady: boolean;
  isUnlocked: boolean;
  configureBiometrics: () => Promise<{ ok: boolean; error?: string }>;
  configurePin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  unlock: (pin?: string) => Promise<{ ok: boolean; error?: string }>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<LockMode | null>(null);
  const [isReady, setIsReady] = useState(Platform.OS === "web");
  const [isUnlocked, setIsUnlocked] = useState(Platform.OS === "web");

  useEffect(() => {
    if (Platform.OS === "web") return;
    SecureStore.getItemAsync(MODE_KEY).then((stored) => {
      const nextMode = stored === "biometrics" || stored === "pin" ? stored : null;
      setMode(nextMode);
      setIsUnlocked(!nextMode);
      setIsReady(true);
    }).catch(() => setIsReady(true));
  }, []);

  useEffect(() => {
    if (Platform.OS === "web" || !mode) return;
    let previous = AppState.currentState;
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active" && previous !== "active") setIsUnlocked(false);
      previous = next;
    });
    return () => subscription.remove();
  }, [mode]);

  const configureBiometrics = async () => {
    if (Platform.OS === "web") return { ok: false, error: "App lock is only available on a mobile device." };
    if (!(await LocalAuthentication.hasHardwareAsync()) || !(await LocalAuthentication.isEnrolledAsync())) {
      return { ok: false, error: "No enrolled biometrics were found on this device." };
    }
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Confirm TrackEs app lock" });
    if (!result.success) return { ok: false, error: "Biometric verification was cancelled or failed." };
    await SecureStore.setItemAsync(MODE_KEY, "biometrics", { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
    setMode("biometrics");
    setIsUnlocked(true);
    return { ok: true };
  };

  const configurePin = async (pin: string) => {
    if (!/^\d{4,8}$/.test(pin)) return { ok: false, error: "PIN must contain 4 to 8 digits." };
    await SecureStore.setItemAsync(PIN_KEY, pin, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
    await SecureStore.setItemAsync(MODE_KEY, "pin", { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
    setMode("pin");
    setIsUnlocked(true);
    return { ok: true };
  };

  const unlock = async (pin?: string) => {
    if (mode === "biometrics") {
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Unlock TrackEs" });
      if (result.success) setIsUnlocked(true);
      return result.success ? { ok: true } : { ok: false, error: "Biometric verification failed." };
    }
    if (mode === "pin") {
      const stored = await SecureStore.getItemAsync(PIN_KEY);
      if (stored && pin === stored) {
        setIsUnlocked(true);
        return { ok: true };
      }
      return { ok: false, error: "Incorrect PIN." };
    }
    setIsUnlocked(true);
    return { ok: true };
  };

  return <AuthContext.Provider value={{ mode, isReady, isUnlocked, configureBiometrics, configurePin, unlock }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

export function AppLockGate({ children }: PropsWithChildren) {
  const { mode, isReady, isUnlocked, unlock } = useAuth();
  const segments = useSegments();
  const isSetupRoute = (segments as readonly string[]).includes("security-setup");
  if (!isReady) return <LockLoading />;
  if (Platform.OS === "web") return <>{children}</>;
  if (!mode && !isSetupRoute) return <Redirect href="/security-setup" />;
  if (mode && !isUnlocked) return <UnlockScreen mode={mode} unlock={unlock} />;
  return <>{children}</>;
}

function LockLoading() {
  return <View style={styles.loading}><LockKeyhole size={30} color="#111827" /></View>;
}

function UnlockScreen({ mode, unlock }: { mode: LockMode; unlock: (pin?: string) => Promise<{ ok: boolean; error?: string }> }) {
  const theme = useTheme();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const submit = async () => {
    const result = await unlock(pin);
    if (!result.ok) setError(result.error ?? "Unable to unlock the app.");
  };
  return <View style={[styles.lockScreen, { backgroundColor: theme.background }]}>
    <ThemedView type="backgroundElement" style={styles.lockCard}>
      <View style={styles.lockIcon}><LockKeyhole color="#fff" size={25} /></View>
      <ThemedText type="subtitle">Unlock TrackEs</ThemedText>
      <ThemedText type="default" themeColor="textSecondary">Your data is stored locally on this device.</ThemedText>
      {mode === "pin" ? <TextInput autoFocus value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry maxLength={8} placeholder="Enter PIN" placeholderTextColor={theme.textSecondary} style={[styles.pinInput, { color: theme.text, borderColor: theme.backgroundSelected }]} /> : null}
      {error ? <ThemedText type="small" style={styles.error}>{error}</ThemedText> : null}
      <Pressable onPress={submit} style={styles.unlockButton}>
        {mode === "pin" ? <KeyRound color="#fff" size={19} /> : <LockKeyhole color="#fff" size={19} />}
        <ThemedText type="smallBold" style={styles.buttonText}>{mode === "pin" ? "Unlock with PIN" : "Unlock with biometrics"}</ThemedText>
      </Pressable>
    </ThemedView>
  </View>;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  lockScreen: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  lockCard: { width: "100%", maxWidth: 440, borderRadius: 28, padding: 24, gap: 12 },
  lockIcon: { width: 50, height: 50, borderRadius: 17, backgroundColor: "#111827", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  pinInput: { minHeight: 54, borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, fontSize: 20, letterSpacing: 8 },
  error: { color: "#DC2626" },
  unlockButton: { minHeight: 54, borderRadius: 18, backgroundColor: "#111827", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 },
  buttonText: { color: "#fff" },
});
