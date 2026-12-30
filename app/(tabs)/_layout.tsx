import { TetsuColors } from '@/constants/TetsuTheme';
import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types/database';
import { Tabs } from 'expo-router';
import { Gamepad2, Shield, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) setProfile(null);
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (active) setProfile(data ?? null);
    }

    loadProfile();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        if (active) setProfile(null);
      } else {
        loadProfile();
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Soma a altura da barra com a área segura inferior dos gestos/botões do Android
  const bottomPadding = Math.max(insets.bottom, 12);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: TetsuColors.accent,
        tabBarInactiveTintColor: TetsuColors.muted,
        tabBarStyle: {
          backgroundColor: TetsuColors.surface,
          borderTopColor: TetsuColors.border,
          borderTopWidth: 1,
          height: 60 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
          letterSpacing: 0.8,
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
          title: profile ? profile.username.toUpperCase() : 'TETSU ID',
          headerTitle: profile ? `${profile.username.toUpperCase()} (${profile.tetsu_id})` : 'PORTAL TETSU ID',
          tabBarIcon: ({ color, size, focused }) =>
            profile?.avatar_url ? (
              <View
                style={{
                  width: size + 4,
                  height: size + 4,
                  borderRadius: (size + 4) / 2,
                  borderWidth: 1.5,
                  borderColor: focused ? TetsuColors.accent : TetsuColors.border,
                  overflow: 'hidden',
                }}
              >
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={{ width: '100%', height: '100%' }}
                />
              </View>
            ) : (
              <User color={color} size={size} />
            ),
        }}
      />
    </Tabs>
  );
}
