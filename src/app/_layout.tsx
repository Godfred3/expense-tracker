import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { useFonts, Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold } from "@expo-google-fonts/outfit";
import { AppLockGate, AuthProvider } from "@/lib/auth";
import { initializeDatabase, TransactionsProvider } from "@/lib/transactions";
import { ToastProvider } from "@/components/toast";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });

  if (!fontsLoaded) return null;

  return <SQLiteProvider databaseName="trackes.db" onInit={initializeDatabase}>
    <AuthProvider>
      <TransactionsProvider>
        <ToastProvider>
          <AppLockGate>
            <Stack screenOptions={{ headerBackButtonDisplayMode: "minimal" }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="search" options={{ title: "Search transactions" }} />
            <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
            <Stack.Screen name="budget" options={{ title: "Monthly budget" }} />
            <Stack.Screen name="categories" options={{ title: "Categories" }} />
            <Stack.Screen name="export" options={{ title: "Export data" }} />
            <Stack.Screen name="security-setup" options={{ title: "App lock" }} />
            <Stack.Screen name="date-picker" options={{ title: "Choose date", presentation: "formSheet" }} />
            <Stack.Screen name="transaction/[id]" options={{ title: "Transaction details" }} />
            <Stack.Screen name="transaction/edit/[id]" options={{ title: "Edit transaction" }} />
            </Stack>
          </AppLockGate>
        </ToastProvider>
      </TransactionsProvider>
    </AuthProvider>
  </SQLiteProvider>;
}
