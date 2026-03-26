import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/lib/supabase';

const { width, height } = Dimensions.get('window');

// --- PALETA DE COLORES AZUL MINIMALISTA ---
const COLOR_SKY_BLUE = '#0284C7'; 
const COLOR_ACCENT = '#0EA5E9'; 
const COLOR_BG = '#FFFFFF'; 
const COLOR_TEXT_MAIN = '#0F172A'; 
const COLOR_TEXT_MUTED = '#64748B'; 

// --- SVGs DEL CIELO Y OLA ---
const NightSkyBg = () => (
  <Svg width={width} height={height * 0.35} viewBox={`0 0 ${width} ${height * 0.35}`} style={StyleSheet.absoluteFill}>
    <Path d={`M0 0 H${width} V${height * 0.35} H0 Z`} fill={COLOR_SKY_BLUE} />
    <Path d={`M-20 60 Q80 30 160 75 Q240 120 320 60 Q400 10 ${width + 20} 55`} stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" fill="none" />
    <Path d={`M-20 105 Q60 75 150 115 Q240 158 330 98 Q410 48 ${width + 20} 90`} stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" fill="none" />
    <Circle cx={width * 0.15} cy={height * 0.08} r="1.5" fill="#FFF" opacity="0.8" />
    <Circle cx={width * 0.85} cy={height * 0.12} r="2" fill="#FFF" opacity="0.9" />
    <Circle cx={width * 0.55} cy={height * 0.22} r="1" fill="#FFF" opacity="0.5" />
    <Path d={`M${width * 0.75} ${height * 0.05} L${width * 0.65} ${height * 0.12}`} stroke="#FFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
  </Svg>
);

const WaveDivider = () => (
  <Svg width={width} height={70} viewBox={`0 0 ${width} 70`}>
    <Path d={`M0 0 Q${width * 0.15} 48 ${width * 0.38} 32 Q${width * 0.6} 14 ${width * 0.72} 44 Q${width * 0.88} 68 ${width} 38 L${width} 70 L0 70 Z`} fill={COLOR_BG} />
  </Svg>
);

// --- ICONOS ---
const LockIcon = () => <Svg width="16" height="16" viewBox="0 0 24 24" fill="none"><Path d="M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z" stroke="#94A3B8" strokeWidth="1.8" fill="none" /><Path d="M7 11V7a5 5 0 0110 0v4" stroke="#94A3B8" strokeWidth="1.8" fill="none" /></Svg>;
const EyeIcon = ({ visible }: { visible: boolean }) => <Svg width="18" height="18" viewBox="0 0 24 24" fill="none">{visible ? <><Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#94A3B8" strokeWidth="1.8" fill="none" /><Circle cx="12" cy="12" r="3" stroke="#94A3B8" strokeWidth="1.8" fill="none" /></> : <><Path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" stroke="#94A3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" /><Path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" stroke="#94A3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" /><Path d="M1 1l22 22" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" /></>}</Svg>;

export default function UpdatePasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function updatePassword() {
    if (password.length < 6) {
      Alert.alert('Contraseña débil', 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    
    // Supabase ya sabe quién es el usuario gracias al enlace profundo
    const { error } = await supabase.auth.updateUser({
      password: password,
    });

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('¡Éxito!', 'Tu contraseña ha sido actualizada correctamente.');
      // Lo mandamos directo al Dashboard (Panel Principal)
      router.replace('/(tabs)' as any);
    }
    setLoading(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLOR_SKY_BLUE} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          
          <View style={styles.topSection}>
            <NightSkyBg />
          </View>

          <View style={styles.waveContainer}>
            <WaveDivider />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.title}>Nueva Contraseña</Text>
            <View style={styles.titleUnderline} />
            
            <Text style={styles.subtitle}>
              Por favor, ingresa tu nueva contraseña para acceder a Fintrack. Asegúrate de no olvidarla esta vez.
            </Text>

            <Text style={styles.label}>Nueva Contraseña</Text>
            <View style={styles.inputContainer}>
              <View style={styles.inputIcon}><LockIcon /></View>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                <EyeIcon visible={showPassword} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={updatePassword} disabled={loading} activeOpacity={0.85}>
              {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Actualizar Contraseña</Text>}
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLOR_BG },
  topSection: { height: height * 0.35, backgroundColor: COLOR_SKY_BLUE, overflow: 'hidden' },
  waveContainer: { marginTop: -2, backgroundColor: COLOR_SKY_BLUE },
  formSection: { flex: 1, backgroundColor: COLOR_BG, paddingHorizontal: 28, paddingTop: 4, paddingBottom: 40 },
  title: { fontSize: 32, fontWeight: '700', color: COLOR_TEXT_MAIN, letterSpacing: -0.8, marginBottom: 6 },
  titleUnderline: { width: 32, height: 4, backgroundColor: COLOR_ACCENT, borderRadius: 2, marginBottom: 20 },
  subtitle: { fontSize: 15, color: COLOR_TEXT_MUTED, lineHeight: 22, marginBottom: 35 },
  label: { fontSize: 12, fontWeight: '600', color: COLOR_TEXT_MUTED, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1.5, borderBottomColor: '#E2E8F0', marginBottom: 40, paddingBottom: 10 },
  inputIcon: { paddingRight: 12, justifyContent: 'center' },
  input: { flex: 1, fontSize: 16, color: COLOR_TEXT_MAIN, paddingVertical: 0, fontWeight: '500' },
  eyeButton: { paddingLeft: 8, paddingVertical: 2 },
  primaryButton: { backgroundColor: COLOR_ACCENT, borderRadius: 12, height: 54, alignItems: 'center', justifyContent: 'center', shadowColor: COLOR_ACCENT, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
});