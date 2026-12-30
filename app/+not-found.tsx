import { TetsuColors } from '@/constants/TetsuTheme';
import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: '404' }} />
      <View style={styles.container}>
        <Text style={styles.title}>SETOR NÃO ENCONTRADO</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>RETORNAR À BASE</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: TetsuColors.bg, padding: 20 },
  title: { fontSize: 20, fontWeight: '800', color: TetsuColors.text },
  link: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 20, backgroundColor: TetsuColors.accent },
  linkText: { fontSize: 13, fontWeight: '900', color: TetsuColors.bg },
});
