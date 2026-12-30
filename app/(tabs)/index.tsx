import { TetsuColors } from '@/constants/TetsuTheme';
import { supabase } from '@/lib/supabase';
import type { Game } from '@/types/database';
import * as WebBrowser from 'expo-web-browser';
import { ArrowUpRight } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const SITE_BASE_URL = 'https://site-omega-seven-15.vercel.app';

const FALLBACK_GAME: Game = {
  id: 'bestial-1',
  slug: 'bestial',
  title: 'Bestial',
  tagline: 'Os Deuses jogam e os homens são as peças.',
  description:
    'Aposte no seu Campeão, controle o tabuleiro de 5 slots com geometria de xadrez e domine o Cofre de Moedas.',
  genre: ['TCG Tático', 'Geometria de Xadrez', 'PvP Rollback'],
  status: 'in_development',
  external_url: 'https://vercel.app',
  theme_color: '#FF5E1A',
  cover_image_url: '/images/games/tcg-cover.png',
  banner_image_url: '/images/games/tcg-banner.png',
  is_featured: true,
  display_order: 1,
  created_at: '2026-01-01T00:00:00Z',
};

function resolveImageUrl(path: string) {
  if (!path) return `${SITE_BASE_URL}/images/games/tcg-cover.png`;
  return path.startsWith('/') ? `${SITE_BASE_URL}${path}` : path;
}

export default function UniverseScreen() {
  const [games, setGames] = useState<Game[]>([FALLBACK_GAME]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchGames = useCallback(async () => {
    const { data } = await supabase
      .from('games')
      .select('*')
      .order('display_order', { ascending: true });

    if (data && data.length > 0) {
      setGames(data);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('games')
        .select('*')
        .order('display_order', { ascending: true });

      if (active && data && data.length > 0) {
        setGames(data);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenPortal = async (url: string) => {
    await WebBrowser.openBrowserAsync(url);
  };

  const featuredGame = games.find((g) => g.is_featured) ?? games[0];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchGames();
          }}
          tintColor={TetsuColors.accent}
        />
      }
    >
      {/* Hero Banner com Image absoluta (padrão moderno React Native) */}
      {featuredGame && (
        <View style={styles.heroBanner}>
          <Image
            source={{ uri: resolveImageUrl(featuredGame.banner_image_url) }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay}>
            <View style={styles.badge}>
              <View style={[styles.dot, { backgroundColor: featuredGame.theme_color }]} />
              <Text style={styles.badgeText}>DESTAQUE TETSUVERSE</Text>
            </View>

            <Text style={styles.heroTitle}>{featuredGame.title}</Text>
            <Text style={[styles.heroTagline, { color: featuredGame.theme_color }]}>
              {featuredGame.tagline}
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleOpenPortal(featuredGame.external_url)}
              style={[styles.heroButton, { backgroundColor: featuredGame.theme_color }]}
            >
              <Text style={styles.ctaText}>VISITAR SITE OFICIAL</Text>
              <ArrowUpRight color={TetsuColors.bg} size={18} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Seção de Catálogo */}
      <View style={styles.catalogSection}>
        <Text style={styles.kicker}>{"// PORTFÓLIO OFICIAL"}</Text>
        <Text style={styles.heading}>NOSSOS UNIVERSOS</Text>
        <Text style={styles.subtitle}>
          Selecione um título para acessar seu portal dedicado e sincronizar sua Tetsu ID.
        </Text>

        {loading ? (
          <ActivityIndicator color={TetsuColors.accent} style={{ marginTop: 30 }} />
        ) : (
          games.map((game) => (
            <View key={game.id} style={styles.card}>
              <Image
                source={{ uri: resolveImageUrl(game.cover_image_url) }}
                style={styles.cover}
                resizeMode="cover"
              />

              <View style={styles.cardBody}>
                <View style={styles.tagsRow}>
                  {game.genre.map((tag) => (
                    <View key={tag} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.gameTitle}>{game.title}</Text>
                <Text style={[styles.tagline, { color: game.theme_color }]}>
                  {game.tagline}
                </Text>
                <Text style={styles.description}>{game.description}</Text>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleOpenPortal(game.external_url)}
                  style={[styles.ctaButton, { backgroundColor: game.theme_color }]}
                >
                  <Text style={styles.ctaText}>ACESSAR PORTAL OFICIAL</Text>
                  <ArrowUpRight color={TetsuColors.bg} size={18} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: TetsuColors.bg },
  content: { paddingBottom: 40 },
  heroBanner: {
    width: '100%',
    height: 360,
    backgroundColor: TetsuColors.surfaceElevated,
    position: 'relative',
    overflow: 'hidden',
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 11, 15, 0.72)',
    padding: 20,
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: TetsuColors.border,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(18, 21, 29, 0.85)',
    borderColor: TetsuColors.border,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 6,
    marginBottom: 10,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  badgeText: { color: TetsuColors.text, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  heroTitle: { color: TetsuColors.text, fontSize: 38, fontWeight: '900', textTransform: 'uppercase' },
  heroTagline: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  heroButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
  },
  catalogSection: { padding: 20, paddingTop: 28 },
  kicker: { color: TetsuColors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 2 },
  heading: { color: TetsuColors.text, fontSize: 28, fontWeight: '900', marginTop: 4 },
  subtitle: { color: TetsuColors.muted, fontSize: 14, marginTop: 6, marginBottom: 22, lineHeight: 20 },
  card: {
    backgroundColor: TetsuColors.surface,
    borderColor: TetsuColors.border,
    borderWidth: 1,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 20,
  },
  cover: { width: '100%', height: 190, backgroundColor: TetsuColors.surfaceElevated },
  cardBody: { padding: 18 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  tag: {
    backgroundColor: TetsuColors.surfaceElevated,
    borderColor: TetsuColors.border,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: { color: TetsuColors.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  gameTitle: { color: TetsuColors.text, fontSize: 24, fontWeight: '900', textTransform: 'uppercase' },
  tagline: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  description: { color: TetsuColors.muted, fontSize: 13, lineHeight: 19, marginTop: 10 },
  ctaButton: {
    marginTop: 18,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { color: TetsuColors.bg, fontSize: 13, fontWeight: '900', letterSpacing: 1 },
});
