import { Tabs } from "expo-router";
import { House, Trophy, Medal, UserRound } from "lucide-react-native";
import { TabBar } from "../../src/tabbar";
export default function Layout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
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
