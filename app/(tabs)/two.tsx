import { TetsuColors } from '@/constants/TetsuTheme';
import { Anvil, Cpu, Scale } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

const PILLARS = [
  {
    id: '01',
    icon: Anvil,
    title: 'Engine First // C# Puro',
    desc: 'Núcleos de combate e economia forjados em C# puro, totalmente desacoplados de MonoBehaviour para determinismo matemático.',
  },
  {
    id: '02',
    icon: Cpu,
    title: 'Core White-Label & Netcode',
    desc: 'Pacotes próprios como o Tetsuverse.Gacha preparados para snapshots binários e Rollback Netcode (P2P Síncrono).',
  },
  {
    id: '03',
    icon: Scale,
    title: 'Competitivo Sem Pay-to-Win',
    desc: 'Cartas e mecânicas jogáveis são conquistadas por mérito; sistemas de gacha são estritamente cosméticos.',
  },
];

export default function PublisherScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>{"// MANIFESTO DA PUBLISHER"}</Text>
      <Text style={styles.heading}>FORJADOS NO METAL</Text>
      <Text style={styles.lead}>
        A Tetsuverse une engenharia determinística e design tático profundo para criar mundos
        conectados por uma única identidade: a Tetsu ID.
      </Text>

      {PILLARS.map((item) => {
        const Icon = item.icon;
        return (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon color={TetsuColors.accent} size={22} />
              <Text style={styles.sysId}>SYS // {item.id}</Text>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDesc}>{item.desc}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: TetsuColors.bg },
  content: { padding: 20, paddingBottom: 40 },
  kicker: { color: TetsuColors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 2 },
  heading: { color: TetsuColors.text, fontSize: 28, fontWeight: '900', marginTop: 4 },
  lead: { color: TetsuColors.muted, fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 24 },
  card: {
    backgroundColor: TetsuColors.surface,
    borderColor: TetsuColors.border,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sysId: { color: TetsuColors.muted, fontSize: 11, fontWeight: '700' },
  cardTitle: { color: TetsuColors.text, fontSize: 18, fontWeight: '800', textTransform: 'uppercase' },
  cardDesc: { color: TetsuColors.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
});
