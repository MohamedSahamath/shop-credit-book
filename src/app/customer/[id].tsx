import { useEffect } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCustomerStore } from "../../store/customerStore";
import { useEntryStore } from "../../store/entryStore";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import { confirmAction } from "../../utils/confirm";
import { formatMoney, formatDate } from "../../utils/format";
import { colors, spacing } from "../../constants/theme";

export default function CustomerDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const customer = useCustomerStore((s) => s.customers.find((c) => c.id === id));
  const deleteCustomer = useCustomerStore((s) => s.deleteCustomer);
  const saving = useCustomerStore((s) => s.saving);

  const entries = useEntryStore((s) => s.entries);
  const loading = useEntryStore((s) => s.loading);
  const error = useEntryStore((s) => s.error);
  const loadEntries = useEntryStore((s) => s.loadEntries);

  useEffect(() => {
    if (id) loadEntries(id);
  }, [id, loadEntries]);

  if (!customer) return <EmptyState message="Customer not found." />;

  const owes = customer.balance > 0;

  const openEntryForm = (type: "credit" | "payment") =>
    router.push({ pathname: "/entry-form", params: { customerId: customer.id, type } });

  const handleDelete = () => {
    confirmAction(
      "Delete customer",
      `Delete ${customer.name} and all their history? This cannot be undone.`,
      "Delete",
      async () => {
        const success = await deleteCustomer(customer.id);
        if (success) router.back();
      }
    );
  };

  const header = (
    <View>
      <View style={[styles.balanceCard, { backgroundColor: owes ? colors.danger : colors.primary }]}>
        <Text style={styles.balanceLabel}>{owes ? "Owes the shop" : "All settled"}</Text>
        <Text style={styles.balanceAmount}>{formatMoney(customer.balance)}</Text>
        <Text style={styles.phone}>📞 {customer.phone}</Text>
        {customer.note ? <Text style={styles.note}>{customer.note}</Text> : null}
      </View>

      <View style={styles.row}>
        <View style={styles.half}>
          <Button title="+ Credit" variant="danger" onPress={() => openEntryForm("credit")} />
        </View>
        <View style={styles.half}>
          <Button title="+ Payment" onPress={() => openEntryForm("payment")} />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.half}>
          <Button
            title="Edit"
            variant="outline"
            onPress={() => router.push({ pathname: "/customer-form", params: { id: customer.id } })}
          />
        </View>
        <View style={styles.half}>
          <Button title="Delete" variant="outline" onPress={handleDelete} loading={saving} />
        </View>
      </View>

      <Text style={styles.sectionTitle}>History</Text>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: customer.name }} />

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={styles.container}
        refreshing={loading}
        onRefresh={() => loadEntries(customer.id)}
        ListEmptyComponent={
          loading ? null : <EmptyState message="No entries yet. Add a credit or payment." />
        }
        renderItem={({ item }) => {
          const isCredit = item.type === "credit";
          return (
            // tap an entry to edit or delete it
            <Pressable
              style={styles.entry}
              onPress={() =>
                router.push({
                  pathname: "/entry-form",
                  params: { customerId: customer.id, entryId: item.id },
                })
              }
            >
              <View style={styles.flex}>
                <Text style={styles.entryType}>{isCredit ? "Credit (took goods)" : "Payment"}</Text>
                {item.note ? <Text style={styles.entryNote}>{item.note}</Text> : null}
                <Text style={styles.entryDate}>{formatDate(item.createdAt)}</Text>
              </View>
              <Text style={[styles.entryAmount, { color: isCredit ? colors.danger : colors.primary }]}>
                {isCredit ? "+" : "-"} {formatMoney(item.amount)}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  flex: { flex: 1 },
  balanceCard: { borderRadius: 16, padding: spacing.lg, marginBottom: spacing.md },
  balanceLabel: { color: colors.white, opacity: 0.9, fontSize: 15 },
  balanceAmount: { color: colors.white, fontSize: 34, fontWeight: "800", marginVertical: spacing.xs },
  phone: { color: colors.white, fontSize: 15 },
  note: { color: colors.white, opacity: 0.9, marginTop: spacing.xs },
  row: { flexDirection: "row", gap: spacing.sm },
  half: { flex: 1 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  error: { color: colors.danger, marginBottom: spacing.sm },
  entry: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  entryType: { fontSize: 15, fontWeight: "600", color: colors.text },
  entryNote: { fontSize: 14, color: colors.text, marginTop: 2 },
  entryDate: { fontSize: 13, color: colors.muted, marginTop: 2 },
  entryAmount: { fontSize: 16, fontWeight: "700" },
});