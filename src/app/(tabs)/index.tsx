import { View, Text, StyleSheet, ScrollView, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { useCustomerStore } from "../../store/customerStore";
import { useAuthStore } from "../../store/authStore";
import CustomerCard from "../../components/CustomerCard";
import EmptyState from "../../components/EmptyState";
import LoadingScreen from "../../components/LoadingScreen";
import Button from "../../components/Button";
import { colors, spacing } from "../../constants/theme";
import { formatMoney } from "../../utils/format";

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const customers = useCustomerStore((s) => s.customers);
  const loading = useCustomerStore((s) => s.loading);
  const error = useCustomerStore((s) => s.error);
  const loadCustomers = useCustomerStore((s) => s.loadCustomers);
  const withDues = customers.filter((c) => c.balance > 0);
  const totalOutstanding = withDues.reduce((sum, c) => sum + c.balance, 0);
  const topDues = [...withDues].sort((a, b) => b.balance - a.balance).slice(0, 5);

  if (loading && customers.length === 0) return <LoadingScreen />;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadCustomers} />}
    >
      <Text style={styles.greeting}>Hello, {user?.displayName || "Shop Owner"} 👋</Text>

      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total money to collect</Text>
        <Text style={styles.totalAmount}>{formatMoney(totalOutstanding)}</Text>
      </View>

      <View style={styles.row}>
        <View style={styles.smallCard}>
          <Text style={styles.smallNumber}>{customers.length}</Text>
          <Text style={styles.smallLabel}>Customers</Text>
        </View>
        <View style={styles.smallCard}>
          <Text style={[styles.smallNumber, { color: colors.danger }]}>{withDues.length}</Text>
          <Text style={styles.smallLabel}>With dues</Text>
        </View>
      </View>

      <Button title="+ Add Customer" onPress={() => router.push("/customer-form")} />

      <Text style={styles.sectionTitle}>Highest dues</Text>
      {topDues.length === 0 ? (
        <EmptyState message="No one owes money right now 🎉" />
      ) : (
        topDues.map((c) => (
          <CustomerCard
            key={c.id}
            customer={c}
            onPress={() => router.push({ pathname: "/customer/[id]", params: { id: c.id } })}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  greeting: { fontSize: 20, fontWeight: "700", color: colors.text, marginBottom: spacing.md },
  error: { color: colors.danger, marginBottom: spacing.sm },
  totalCard: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  totalLabel: { color: colors.primaryLight, fontSize: 15 },
  totalAmount: { color: colors.white, fontSize: 32, fontWeight: "800", marginTop: spacing.xs },
  row: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.md },
  smallCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  smallNumber: { fontSize: 24, fontWeight: "800", color: colors.text },
  smallLabel: { color: colors.muted, marginTop: 2 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
});