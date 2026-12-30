import { Pressable, TextInput, useWindowDimensions, View } from "react-native";
import { useState, type ReactNode } from "react";
import { Delete } from "lucide-react-native";
import { T, useColors, purple } from "../ui";
function Key({
  label,
  onPress,
  children,
  wide,
  ready,
  disabled,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
  wide?: boolean;
  ready?: boolean;
  disabled?: boolean;
}) {
  const c = useColors(),
    { height } = useWindowDimensions(),
    [pressed, press] = useState(false);
  // The gaps between keys belong to the touch area, so near misses still count.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      style={{
        flex: wide ? 1.5 : 1,
        height: height < 700 ? 54 : 64,
        paddingHorizontal: 2.5,
        paddingVertical: 3,
      }}
    >
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
          borderBottomWidth: 3,
          borderColor: "rgba(0,0,0,0.2)",
          backgroundColor: pressed || ready ? purple : c.soft,
        }}
      >
        {children}
      </View>
    </Pressable>
  );
}
export function Keyboard({
  mask,
  submit,
  disabled,
  children,
}: {
  mask: string;
  submit: (value: string) => void;
  disabled: boolean;
  children?: ReactNode;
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
  const ready = !disabled && !value.includes("_");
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
    <View style={{ flexGrow: 1, gap: 14 }}>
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
      <View style={{ flexGrow: 1 }} />
      {children}
      <View style={{ marginHorizontal: -14 }}>
        {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((row, i) => (
          <View key={row} style={{ flexDirection: "row" }}>
            {i === 1 && <View style={{ flex: 0.5 }} />}
            {i === 2 && (
              <Key
                wide
                label="Submit"
                ready={ready}
                disabled={!ready}
                onPress={() => key("Enter")}
              >
                <T heavy size={13} color={ready ? "white" : c.muted}>
                  ENTER
                </T>
              </Key>
            )}
            {[...row].map((k) => (
              <Key key={k} label={k} onPress={() => key(k)}>
                <T heavy size={21}>
                  {k}
                </T>
              </Key>
            ))}
            {i === 1 && <View style={{ flex: 0.5 }} />}
            {i === 2 && (
              <Key wide label="Backspace" onPress={() => key("Backspace")}>
                <Delete size={25} color={c.ink} />
              </Key>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
