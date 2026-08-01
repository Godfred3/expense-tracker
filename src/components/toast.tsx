import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ToastKind = "success" | "error";
type Toast = { message: string; kind: ToastKind };
type ToastContextValue = { showToast: (message: string, kind?: ToastKind) => void };
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: PropsWithChildren) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(-12));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const showToast = (message: string, kind: ToastKind = "success") => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, kind }); opacity.setValue(0); translateY.setValue(-12);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 180, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, damping: 16, stiffness: 180, useNativeDriver: true }),
    ]).start();
    timer.current = setTimeout(() => Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -12, duration: 180, useNativeDriver: true }),
    ]).start(() => setToast(null)), 2600);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, [timer]);
  return <ToastContext.Provider value={{ showToast }}>
    {children}
    {toast ? <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.position, { top: insets.top + 12 }, { opacity, transform: [{ translateY }] }]}>
        <View style={[styles.toast, toast.kind === "error" ? styles.error : styles.success]}>
          <Text style={styles.icon}>{toast.kind === "error" ? "!" : "✓"}</Text>
          <Text style={styles.message}>{toast.message}</Text>
        </View>
      </Animated.View>
    </View> : null}
  </ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}

const styles = StyleSheet.create({
  position: { position: "absolute", left: 16, right: 16, alignItems: "center", zIndex: 1000 },
  toast: { maxWidth: 520, minHeight: 48, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10, boxShadow: "0 4px 14px rgba(15, 23, 42, 0.18)" },
  success: { backgroundColor: "#166534" }, error: { backgroundColor: "#B91C1C" },
  icon: { color: "#fff", fontSize: 16, fontWeight: "800" }, message: { color: "#fff", fontSize: 15, fontWeight: "600", flexShrink: 1 },
});
