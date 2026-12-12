import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../constants/theme";
import { Customer } from "../types";
import { formatMoney } from "../utils/format";

type Props = {
  customer: Customer;
  onPress: () => void;
};

export default function CustomerCard({ customer, onPress }: Props) {
  const owes = customer.balance > 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{customer.name.charAt(0).toUpperCase()}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{customer.name}</Text>
        <Text style={styles.phone}>{customer.phone}</Text>
      </View>

      <Text style={[styles.balance, { color: owes ? colors.danger : colors.primary }]}>
                {owes
          ? formatMoney(customer.balance)
          : customer.balance < 0
            ? `Advance ${formatMoney(-customer.balance)}`
            : "Settled"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  avatarText: { color: colors.primary, fontSize: 18, fontWeight: "700" },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600", color: colors.text },
  phone: { fontSize: 13, color: colors.muted, marginTop: 2 },
  balance: { fontSize: 15, fontWeight: "700" },
});