import { useState } from "react";
import { Fingerprint, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useAuth, type LockMode } from "@/lib/auth";

export default function SecuritySetupScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { configureBiometrics, configurePin } = useAuth();
  const [choice, setChoice] = useState<LockMode | null>(null);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const continueSetup = async () => {
    setError("");
    setSaving(true);
    const result = choice === "biometrics"
      ? await configureBiometrics()
      : choice === "pin" && pin === confirmPin
        ? await configurePin(pin)
        : { ok: false, error: "PINs must match." };
    setSaving(false);
    if (!result.ok) {
      setError(result.error ?? "Unable to set up app lock.");
      return;
    }
    router.replace("/");
  };

  return <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 24, paddingTop: 24, paddingBottom: insets.bottom + 24, gap: 16 }}>
    <ThemedView type="backgroundElement" style={styles.hero}>
      <View style={styles.heroIcon}><ShieldCheck color="#fff" size={26} /></View>
      <ThemedText type="subtitle">Keep your money private</ThemedText>
      <ThemedText type="default" themeColor="textSecondary">Choose how you want to unlock TrackEs when you open the app.</ThemedText>
    </ThemedView>

    <Pressable onPress={() => { setChoice("biometrics"); setError(""); }}>
      <ThemedView type="backgroundElement" style={[styles.option, choice === "biometrics" && styles.selectedOption]}>
        <View style={styles.optionIcon}><Fingerprint color={theme.text} size={22} /></View>
        <View style={styles.copy}><ThemedText type="smallBold">Biometrics</ThemedText><ThemedText type="small" themeColor="textSecondary">Use Face ID, Touch ID, or your device fingerprint.</ThemedText></View>
        {choice === "biometrics" ? <ThemedText type="smallBold">Selected</ThemedText> : null}
      </ThemedView>
    </Pressable>

    <Pressable onPress={() => { setChoice("pin"); setError(""); }}>
      <ThemedView type="backgroundElement" style={[styles.option, choice === "pin" && styles.selectedOption]}>
        <View style={styles.optionIcon}><KeyRound color={theme.text} size={22} /></View>
        <View style={styles.copy}><ThemedText type="smallBold">PIN code</ThemedText><ThemedText type="small" themeColor="textSecondary">Unlock with an offline PIN when you open the app.</ThemedText></View>
        {choice === "pin" ? <ThemedText type="smallBold">Selected</ThemedText> : null}
      </ThemedView>
    </Pressable>

    {choice === "pin" ? <ThemedView type="backgroundElement" style={styles.pinCard}>
      <ThemedText type="smallBold">Create your PIN</ThemedText>
      <TextInput value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry maxLength={8} placeholder="4–8 digits" placeholderTextColor={theme.textSecondary} style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]} />
      <TextInput value={confirmPin} onChangeText={setConfirmPin} keyboardType="number-pad" secureTextEntry maxLength={8} placeholder="Confirm PIN" placeholderTextColor={theme.textSecondary} style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]} />
    </ThemedView> : null}

    {error ? <ThemedText type="small" style={styles.error}>{error}</ThemedText> : null}
    <Pressable disabled={!choice || saving} onPress={continueSetup} style={[styles.button, (!choice || saving) && styles.disabledButton]}>
      <LockKeyhole color="#fff" size={20} />
      <ThemedText type="smallBold" style={styles.buttonText}>{saving ? "Setting up…" : choice ? "Enable app lock" : "Choose a lock method"}</ThemedText>
    </Pressable>
  </ScrollView>;
}

const styles = StyleSheet.create({
  hero: { borderRadius: 28, padding: 24, gap: 12 },
  heroIcon: { width: 50, height: 50, borderRadius: 17, backgroundColor: "#111827", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  option: { borderRadius: 24, padding: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  selectedOption: { borderWidth: 2, borderColor: "#111827" },
  optionIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#E5E7EB", alignItems: "center", justifyContent: "center" },
  copy: { flex: 1, gap: 4 },
  pinCard: { borderRadius: 24, padding: 18, gap: 12 },
  input: { minHeight: 52, borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, fontSize: 18, letterSpacing: 5 },
  error: { color: "#DC2626" },
  button: { minHeight: 56, borderRadius: 20, backgroundColor: "#111827", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  disabledButton: { opacity: 0.42 },
  buttonText: { color: "#fff" },
});
