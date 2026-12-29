import { Tabs } from "expo-router";
import { House, Trophy, Medal, UserRound } from "lucide-react-native";
import { useColors } from "../../src/ui";
export default function Layout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: {
          minHeight: 60,
          paddingBottom: 6,
          backgroundColor: c.card,
          borderTopWidth: 0,
        },
        tabBarLabelStyle: { fontFamily: "Bold", fontSize: 12 },
      }}
    >
      {["Home", "Leaderboard", "Achievements", "Profile"].map((title, i) => {
        const Icon = [House, Trophy, Medal, UserRound][i];
        return (
          <Tabs.Screen
            key={title}
            name={["index", "ranks", "badges", "profile"][i]}
            options={{
              title,
              tabBarIcon: ({ color }) => <Icon color={color} size={22} />,
            }}
          />
        );
      })}
    </Tabs>
  );
}
