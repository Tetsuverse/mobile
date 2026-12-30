import { TetsuColors } from '@/constants/TetsuTheme';
import { supabase } from '@/lib/supabase';
import type { LinkedAccount, LinkedProvider, UserProfile } from '@/types/database';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Link2, LogOut, Trash2, User } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function AccountScreen() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [links, setLinks] = useState<LinkedAccount[]>([]);
    const [loading, setLoading] = useState(true);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authLoading, setAuthLoading] = useState(false);

    const [provider, setProvider] = useState<LinkedProvider>('tcg_game');
    const [externalId, setExternalId] = useState('');

    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    const loadAccountData = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            setProfile(null);
            setLinks([]);
            setLoading(false);
            return;
        }

        const { data: userProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (userProfile) {
            setProfile(userProfile);
            const { data: userLinks } = await supabase
                .from('linked_accounts')
                .select('*')
                .eq('user_id', user.id);
            setLinks(userLinks ?? []);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;
        (async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!active) return;

            if (!user) {
                setProfile(null);
                setLinks([]);
                setLoading(false);
                return;
            }

            const { data: userProfile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (active && userProfile) {
                setProfile(userProfile);
                const { data: userLinks } = await supabase
                    .from('linked_accounts')
                    .select('*')
                    .eq('user_id', user.id);
                if (active) setLinks(userLinks ?? []);
            }
            if (active) setLoading(false);
        })();
        return () => {
            active = false;
        };
    }, []);

    const handleLogin = async () => {
        if (!email || !password) return;
        setAuthLoading(true);
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        setAuthLoading(false);

        if (error) {
            Alert.alert('Erro de Acesso', error.message);
            return;
        }
        loadAccountData();
    };

    const handleAddLink = async () => {
        if (!profile || !externalId.trim()) return;
        const { data, error } = await supabase
            .from('linked_accounts')
            .upsert(
                {
                    user_id: profile.id,
                    provider,
                    external_account_id: externalId.trim(),
                },
                { onConflict: 'user_id,provider' }
            )
            .select()
            .single();

        if (!error && data) {
            setLinks((prev) => [data, ...prev.filter((i) => i.provider !== provider)]);
            setExternalId('');
        }
    };

    const handleUnlink = async (id: string) => {
        const { error } = await supabase.from('linked_accounts').delete().eq('id', id);
        if (!error) {
            setLinks((prev) => prev.filter((item) => item.id !== id));
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setProfile(null);
        setLinks([]);
    };

    const handlePickAndUploadAvatar = async () => {
        if (!profile) return;

        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert('Permissão necessária', 'Libere o acesso à galeria para trocar seu avatar.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.85,
        });

        if (result.canceled || !result.assets[0]) return;

        try {
            setUploadingAvatar(true);
            const asset = result.assets[0];
            const response = await fetch(asset.uri);
            const arrayBuffer = await response.arrayBuffer();

            const filePath = `${profile.id}/avatar-${Date.now()}.jpg`;

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, arrayBuffer, {
                    contentType: asset.mimeType ?? 'image/jpeg',
                    upsert: true,
                });

            if (uploadError) {
                Alert.alert('Erro no Upload', uploadError.message);
                return;
            }

            const { data: publicUrlData } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);

            const newAvatarUrl = publicUrlData.publicUrl;

            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: newAvatarUrl })
                .eq('id', profile.id);

            if (!updateError) {
                setProfile((prev) => (prev ? { ...prev, avatar_url: newAvatarUrl } : null));
                await supabase.auth.refreshSession();
            }
        } finally {
            setUploadingAvatar(false);
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator color={TetsuColors.accent} size="large" />
            </View>
        );
    }

    if (!profile) {
        return (
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <Text style={styles.kicker}>{"// SINGLE SIGN-ON"}</Text>
                <Text style={styles.heading}>ACESSAR TETSU ID</Text>
                <Text style={styles.subtitle}>
                    Entre com sua conta Tetsuverse para sincronizar seu perfil e jogos vinculados.
                </Text>

                <View style={styles.card}>
                    <Text style={styles.label}>E-MAIL</Text>
                    <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="jogador@tetsuverse.com"
                        placeholderTextColor={TetsuColors.muted}
                        style={styles.input}
                    />

                    <Text style={styles.label}>SENHA</Text>
                    <TextInput
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        placeholder="••••••••"
                        placeholderTextColor={TetsuColors.muted}
                        style={styles.input}
                    />

                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={handleLogin}
                        disabled={authLoading}
                        style={styles.primaryBtn}
                    >
                        <Text style={styles.primaryBtnText}>
                            {authLoading ? 'CONECTANDO...' : 'ENTRAR NO ECOSSISTEMA'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Crachá do Jogador */}
            <View style={[styles.card, styles.profileCard]}>
                <View style={styles.profileRow}>
                    {profile.avatar_url ? (
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handlePickAndUploadAvatar}
                            disabled={uploadingAvatar}
                            style={{ position: 'relative' }}
                        >
                            {profile.avatar_url ? (
                                <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <User color={TetsuColors.muted} size={28} />
                                </View>
                            )}

                            <View
                                style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    right: 0,
                                    backgroundColor: TetsuColors.accent,
                                    width: 24,
                                    height: 24,
                                    borderRadius: 12,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderWidth: 2,
                                    borderColor: TetsuColors.surface,
                                }}
                            >
                                {uploadingAvatar ? (
                                    <ActivityIndicator size="small" color={TetsuColors.bg} />
                                ) : (
                                    <Camera color={TetsuColors.bg} size={13} />
                                )}
                            </View>
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <User color={TetsuColors.muted} size={28} />
                        </View>
                    )}
                    <View style={{ flex: 1 }}>
                        <Text style={styles.tetsuBadge}>{profile.tetsu_id}</Text>
                        <Text style={styles.username}>{profile.username}</Text>
                        <Text style={styles.email}>{profile.email}</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                        <LogOut color={TetsuColors.muted} size={20} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Vincular Conta */}
            <View style={styles.card}>
                <View style={styles.sectionHeader}>
                    <Link2 color={TetsuColors.accent} size={18} />
                    <Text style={styles.sectionTitle}>VINCULAR CONTA / JOGO</Text>
                </View>

                <View style={styles.providerPills}>
                    {(['tcg_game', 'discord', 'steam', 'epic'] as LinkedProvider[]).map((item) => (
                        <TouchableOpacity
                            key={item}
                            onPress={() => setProvider(item)}
                            style={[styles.pill, provider === item && styles.pillActive]}
                        >
                            <Text style={[styles.pillText, provider === item && styles.pillTextActive]}>
                                {item === 'tcg_game' ? 'BESTIAL' : item.toUpperCase()}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <TextInput
                    value={externalId}
                    onChangeText={setExternalId}
                    placeholder="Insira o UID ou ID externo"
                    placeholderTextColor={TetsuColors.muted}
                    style={styles.input}
                />

                <TouchableOpacity onPress={handleAddLink} style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>SINCRONIZAR VÍNCULO</Text>
                </TouchableOpacity>
            </View>

            {/* Conexões Ativas */}
            <Text style={styles.listHeading}>CONEXÕES ATIVAS ({links.length})</Text>
            {links.map((link) => (
                <View key={link.id} style={styles.linkItem}>
                    <View>
                        <Text style={styles.linkProvider}>{link.provider.toUpperCase()}</Text>
                        <Text style={styles.linkId}>ID: {link.external_account_id}</Text>
                    </View>
                    <TouchableOpacity onPress={() => handleUnlink(link.id)}>
                        <Trash2 color={TetsuColors.danger} size={18} />
                    </TouchableOpacity>
                </View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: TetsuColors.bg },
    centered: { justifyContent: 'center', alignItems: 'center' },
    content: { padding: 20, paddingBottom: 40 },
    kicker: { color: TetsuColors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 2 },
    heading: { color: TetsuColors.text, fontSize: 28, fontWeight: '900', marginTop: 4 },
    subtitle: { color: TetsuColors.muted, fontSize: 14, marginTop: 6, marginBottom: 20 },
    card: {
        backgroundColor: TetsuColors.surface,
        borderColor: TetsuColors.border,
        borderWidth: 1,
        padding: 18,
        marginBottom: 18,
    },
    profileCard: { borderLeftWidth: 4, borderLeftColor: TetsuColors.accent },
    profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    avatar: { width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: TetsuColors.accent },
    avatarPlaceholder: {
        width: 62,
        height: 62,
        borderRadius: 31,
        backgroundColor: TetsuColors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tetsuBadge: { color: TetsuColors.accent, fontSize: 12, fontWeight: '800' },
    username: { color: TetsuColors.text, fontSize: 22, fontWeight: '900', textTransform: 'uppercase' },
    email: { color: TetsuColors.muted, fontSize: 12 },
    logoutBtn: { padding: 8 },
    label: { color: TetsuColors.muted, fontSize: 11, fontWeight: '700', marginBottom: 6, marginTop: 10 },
    input: {
        backgroundColor: TetsuColors.bg,
        borderColor: TetsuColors.border,
        borderWidth: 1,
        color: TetsuColors.text,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        marginBottom: 12,
    },
    primaryBtn: { backgroundColor: TetsuColors.accent, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
    primaryBtnText: { color: TetsuColors.bg, fontSize: 13, fontWeight: '900', letterSpacing: 1 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
    sectionTitle: { color: TetsuColors.text, fontSize: 16, fontWeight: '800' },
    providerPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    pill: {
        borderColor: TetsuColors.border,
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: TetsuColors.bg,
    },
    pillActive: { borderColor: TetsuColors.accent, backgroundColor: TetsuColors.surfaceElevated },
    pillText: { color: TetsuColors.muted, fontSize: 11, fontWeight: '700' },
    pillTextActive: { color: TetsuColors.accent },
    listHeading: { color: TetsuColors.text, fontSize: 14, fontWeight: '800', marginBottom: 10 },
    linkItem: {
        backgroundColor: TetsuColors.surface,
        borderColor: TetsuColors.border,
        borderWidth: 1,
        padding: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    linkProvider: { color: TetsuColors.text, fontSize: 13, fontWeight: '800' },
    linkId: { color: TetsuColors.muted, fontSize: 12, marginTop: 2 },
});