import { TetsuColors } from '@/constants/TetsuTheme';
import { Tabs } from 'expo-router';
import { Gamepad2, Shield, User } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: TetsuColors.accent,
        tabBarInactiveTintColor: TetsuColors.muted,
        tabBarStyle: {
          backgroundColor: TetsuColors.surface,
          borderTopColor: TetsuColors.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerStyle: {
          backgroundColor: TetsuColors.bg,
          borderBottomColor: TetsuColors.border,
          borderBottomWidth: 1,
        },
        headerTintColor: TetsuColors.text,
        headerTitleStyle: {
          fontWeight: '800',
          letterSpacing: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'UNIVERSO',
          headerTitle: '鉄 TETSUVERSE',
          tabBarIcon: ({ color, size }) => <Gamepad2 color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'A PUBLISHER',
          headerTitle: 'MANIFESTO // C# CORE',
          tabBarIcon: ({ color, size }) => <Shield color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="acount"
        options={{
          title: 'TETSU ID',
          headerTitle: 'PORTAL TETSU ID',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
