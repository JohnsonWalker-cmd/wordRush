import { Pressable, TextInput, View } from "react-native";
import { useState } from "react";
import { Delete } from "lucide-react-native";
import { Button, T, useColors, purple } from "../ui";
export function Keyboard({
  mask,
  submit,
  disabled,
}: {
  mask: string;
  submit: (value: string) => void;
  disabled: boolean;
}) {
  const c = useColors();
  const [letters, set] = useState<Record<number, string>>({});
  const [focus, select] = useState(mask.indexOf("_"));
  const slots = [...mask]
    .map((x, i) => (x === "_" ? i : -1))
    .filter((i) => i >= 0);
  const active = slots.includes(focus)
    ? focus
    : (slots.find((i) => !letters[i]) ?? slots[0]);
  const value = [...mask]
    .map((x, i) => (x === "_" ? letters[i] || "_" : x))
    .join("");
  function key(k: string) {
    if (disabled) return;
    if (k === "Enter") {
      if (!value.includes("_")) submit(value);
      return;
    }
    if (k === "Backspace") {
      const i = letters[active]
        ? active
        : (slots.filter((i) => i < active && letters[i]).pop() ?? active);
      set({ ...letters, [i]: "" });
      select(i);
    } else if (/^[A-Z]$/.test(k)) {
      const draft = { ...letters, [active]: k };
      set(draft);
      select(
        slots.find((i) => i > active && !draft[i]) ??
          slots.find((i) => !draft[i]) ??
          active,
      );
    }
  }
  return (
    <View style={{ gap: 18 }}>
      <TextInput
        autoFocus
        showSoftInputOnFocus={false}
        accessibilityLabel="Physical keyboard"
        style={{ position: "absolute", opacity: 0, width: 1, height: 1 }}
        value=""
        onKeyPress={(e) =>
          key(
            e.nativeEvent.key.length === 1
              ? e.nativeEvent.key.toUpperCase()
              : e.nativeEvent.key,
          )
        }
      />
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 5,
          paddingVertical: 12,
        }}
      >
        {[...value].map((x, i) => {
          const editable = slots.includes(i);
          return (
            <Pressable
              key={i}
              disabled={!editable || disabled}
              accessibilityLabel={
                "Tile " +
                (i + 1) +
                " " +
                (x === "_" ? "blank" : x) +
                (editable ? " editable" : " locked")
              }
              onPress={() => select(i)}
              style={{
                width:
                  mask.length <= 6
                    ? "14%"
                    : mask.length <= 10
                      ? "8.5%"
                      : "9.5%",
                maxWidth: 54,
                height: 54,
                backgroundColor: editable ? c.card : c.soft,
                borderRadius: 10,
                borderWidth: 2,
                borderBottomWidth: 5,
                borderColor:
                  i === active ? c.accent : editable ? "#ac9fee" : c.soft,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <T size={23} heavy color={editable ? c.accent : c.ink}>
                {x === "_" ? "" : x}
              </T>
            </Pressable>
          );
        })}
      </View>
      {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM<"].map((row) => (
        <View
          key={row}
          style={{ flexDirection: "row", gap: 4, justifyContent: "center" }}
        >
          {[...row].map((k) => (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={k === "<" ? "Backspace" : k}
              onPress={() => key(k === "<" ? "Backspace" : k)}
              style={({ pressed }) => ({
                flex: k === "<" ? 1.6 : 1,
                maxWidth: k === "<" ? "15%" : "9.2%",
                height: 47,
                borderRadius: 9,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: pressed ? purple : c.card,
                borderBottomWidth: 3,
                borderColor: c.soft,
              })}
            >
              {k === "<" ? (
                <Delete size={21} color={c.ink} />
              ) : (
                <T heavy size={18}>
                  {k}
                </T>
              )}
            </Pressable>
          ))}
        </View>
      ))}
      <Button
        label="Submit"
        disabled={disabled || value.includes("_")}
        onPress={() => key("Enter")}
      />
    </View>
  );
}
