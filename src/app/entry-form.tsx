import { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import Input from "../components/Input";
import Button from "../components/Button";
import { useEntryStore } from "../store/entryStore";
import { EntryType } from "../services/entryService";
import { confirmAction } from "../utils/confirm";
import { colors, spacing } from "../constants/theme";

export default function EntryFormScreen() {
  const router = useRouter();
  const { customerId, type, entryId } = useLocalSearchParams<{
    customerId: string;
    type?: EntryType;
    entryId?: string;
  }>();

  const existing = useEntryStore((s) => s.entries.find((e) => e.id === entryId));
  const addEntry = useEntryStore((s) => s.addEntry);
  const updateEntry = useEntryStore((s) => s.updateEntry);
  const deleteEntry = useEntryStore((s) => s.deleteEntry);
  const saving = useEntryStore((s) => s.saving);
  const error = useEntryStore((s) => s.error);

  const isEdit = !!existing;

  const [entryType, setEntryType] = useState<EntryType>(existing?.type ?? type ?? "credit");
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [formError, setFormError] = useState("");

  const handleSave = async () => {
    const value = Number(amount);
    if (!amount || isNaN(value) || value <= 0) {
      setFormError("Please enter an amount greater than 0.");
      return;
    }
    setFormError("");

    const data = { type: entryType, amount: value, note: note.trim() };
    const success = existing
      ? await updateEntry(customerId, existing, data)
      : await addEntry(customerId, data);

    if (success) router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    confirmAction("Delete entry", "Delete this entry? The balance will be updated.", "Delete", async () => {
      const success = await deleteEntry(customerId, existing);
      if (success) router.back();
    });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: isEdit ? "Edit Entry" : "New Entry" }} />

      {}
      <Text style={styles.label}>Type</Text>
      <View style={styles.toggleRow}>
        <Pressable
          style={[styles.toggle, entryType === "credit" && styles.creditActive]}
          onPress={() => setEntryType("credit")}
        >
          <Text style={[styles.toggleText, entryType === "credit" && styles.activeText]}>
            Credit (took goods)
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggle, entryType === "payment" && styles.paymentActive]}
          onPress={() => setEntryType("payment")}
        >
          <Text style={[styles.toggleText, entryType === "payment" && styles.activeText]}>
            Payment (paid money)
          </Text>
        </Pressable>
      </View>

      <Input
        label="Amount (Rs.)"
        value={amount}
        onChangeText={setAmount}
        placeholder="e.g. 1500"
        keyboardType="numeric"
      />
      <Input
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        placeholder="e.g. Rice 5kg, sugar 1kg"
      />

      {(formError || error) && <Text style={styles.error}>{formError || error}</Text>}

      <Button title={isEdit ? "Save Changes" : "Save Entry"} onPress={handleSave} loading={saving} />
      {isEdit && <Button title="Delete Entry" variant="danger" onPress={handleDelete} disabled={saving} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md },
  label: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: spacing.xs },
  toggleRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md },
  toggle: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
  },
  creditActive: { backgroundColor: colors.danger, borderColor: colors.danger },
  paymentActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  toggleText: { fontWeight: "600", color: colors.text, textAlign: "center" },
  activeText: { color: colors.white },
  error: { color: colors.danger, marginBottom: spacing.sm },
});