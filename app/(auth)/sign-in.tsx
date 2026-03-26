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
// importación corregida para el checkbox
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/lib/supabase';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

WebBrowser.maybeCompleteAuthSession();

const { width, height } = Dimensions.get('window');

// --- PALETA DE COLORES AZUL MINIMALISTA ---
const COLOR_SKY_BLUE = '#0284C7'; // Azul profundo
const COLOR_ACCENT = '#0EA5E9'; // Azul celeste brillante
const COLOR_BG = '#FFFFFF'; // Blanco puro para más minimalismo
const COLOR_TEXT_MAIN = '#0F172A'; // Gris muy oscuro casi negro
const COLOR_TEXT_MUTED = '#64748B'; // Gris medio

// --- SVGs DEL CIELO Y NUBES ---
const NightSkyBg = () => (
  <Svg width={width} height={height * 0.42} viewBox={`0 0 ${width} ${height * 0.42}`} style={StyleSheet.absoluteFill}>
    {/* Fondo base del cielo azul profundo */}
    <Path d={`M0 0 H${width} V${height * 0.42} H0 Z`} fill={COLOR_SKY_BLUE} />

    {/* Formas celestiales complejas y fluidas para profundidad */}
    <Path d={`M-20 60 Q80 30 160 75 Q240 120 320 60 Q400 10 ${width + 20} 55`} stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" fill="none" />
    <Path d={`M-20 105 Q60 75 150 115 Q240 158 330 98 Q410 48 ${width + 20} 90`} stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" fill="none" />
    <Path d={`M-20 150 Q70 125 160 160 Q250 195 340 138 Q420 88 ${width + 20} 128`} stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" fill="none" />
    <Path d={`M-20 195 Q90 168 180 198 Q270 228 360 175 Q435 128 ${width + 20} 168`} stroke="rgba(255,255,255,0.04)" strokeWidth="1.5" fill="none" />

    {/* Estrellas minimalistas */}
    <Circle cx={width * 0.15} cy={height * 0.08} r="1.5" fill="#FFF" opacity="0.8" />
    <Circle cx={width * 0.45} cy={height * 0.15} r="2.5" fill="#FFF" opacity="0.9" />
    <Circle cx={width * 0.78} cy={height * 0.06} r="1.5" fill="#FFF" opacity="0.6" />
    <Circle cx={width * 0.88} cy={height * 0.22} r="2" fill="#FFF" opacity="0.8" />
    <Circle cx={width * 0.25} cy={height * 0.25} r="1" fill="#FFF" opacity="0.5" />
    <Circle cx={width * 0.60} cy={height * 0.28} r="1.5" fill="#FFF" opacity="0.7" />

    {/* Meteoros minimalistas / Estrellas fugaces */}
    <Path d={`M${width * 0.32} ${height * 0.03} L${width * 0.25} ${height * 0.08}`} stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <Path d={`M${width * 0.68} ${height * 0.11} L${width * 0.58} ${height * 0.18}`} stroke="#FFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
  </Svg>
);

// ¡TU OLA ORIGINAL INTACTA! Conectando el cielo estrellado con el formulario
const WaveDivider = () => (
  <Svg width={width} height={70} viewBox={`0 0 ${width} 70`}>
    <Path 
      d={`M0 0 Q${width * 0.15} 48 ${width * 0.38} 32 Q${width * 0.6} 14 ${width * 0.72} 44 Q${width * 0.88} 68 ${width} 38 L${width} 70 L0 70 Z`} 
      fill={COLOR_BG} 
    />
  </Svg>
);

// --- ICONOS ---
const MailIcon = () => <Svg width="16" height="16" viewBox="0 0 24 24" fill="none"><Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="#94A3B8" strokeWidth="1.8" fill="none" /><Path d="M22 6l-10 7L2 6" stroke="#94A3B8" strokeWidth="1.8" fill="none" /></Svg>;
const LockIcon = () => <Svg width="16" height="16" viewBox="0 0 24 24" fill="none"><Path d="M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z" stroke="#94A3B8" strokeWidth="1.8" fill="none" /><Path d="M7 11V7a5 5 0 0110 0v4" stroke="#94A3B8" strokeWidth="1.8" fill="none" /></Svg>;
const EyeIcon = ({ visible }: { visible: boolean }) => <Svg width="18" height="18" viewBox="0 0 24 24" fill="none">{visible ? <><Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#94A3B8" strokeWidth="1.8" fill="none" /><Circle cx="12" cy="12" r="3" stroke="#94A3B8" strokeWidth="1.8" fill="none" /></> : <><Path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" stroke="#94A3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" /><Path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" stroke="#94A3B8" strokeWidth="1.8" fill="none" strokeLinecap="round" /><Path d="M1 1l22 22" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" /></>}</Svg>;

// --- COMPONENTE CORREGIDO --- (Cambiado Path por Rect para rx)
const CheckboxIcon = ({ checked }: { checked: boolean }) => (
  <Svg width="16" height="16" viewBox="0 0 16 16">
    <Rect // <--- USAMOS RECT PARA SOPORTAR RX
      x="2" y="2" width="12" height="12"
      fill={checked ? COLOR_ACCENT : 'none'}
      stroke={checked ? COLOR_ACCENT : '#CBD5E1'}
      strokeWidth="1.5"
      rx="3" // <--- AHORA RX SÍ ESTÁ PERMITIDO
    />
    {checked && (
      <Path
        d="M4.5 8l2 2 4-4"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    )}
  </Svg>
);

const GoogleIcon = () => <Svg width="18" height="18" viewBox="0 0 24 24"><Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></Svg>;

export default function SignInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  async function signInWithEmail() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Error al iniciar sesión', error.message);
    setLoading(false);
  }

  async function signInWithGoogle() {
    setLoadingGoogle(true);
    try {
      const redirectUrl = Linking.createURL('');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: redirectUrl, skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
        if (result.type === 'success' && result.url) {
          const urlParams = result.url.split('#')[1] || result.url.split('?')[1];
          if (urlParams) {
            const params = urlParams.split('&').reduce((acc: any, current: string) => {
              const [key, value] = current.split('=');
              acc[key] = value;
              return acc;
            }, {});
            if (params.code) {
              const { error: sessionError } = await supabase.auth.exchangeCodeForSession(params.code);
              if (sessionError) throw sessionError;
            } else if (params.access_token && params.refresh_token) {
              const { error: sessionError } = await supabase.auth.setSession({
                access_token: params.access_token,
                refresh_token: params.refresh_token,
              });
              if (sessionError) throw sessionError;
            }
          }
        }
      }
    } catch (error: any) {
      Alert.alert('Error con Google', error.message);
    } finally {
      setLoadingGoogle(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLOR_SKY_BLUE} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          <View style={styles.topSection}>
            <NightSkyBg />
          </View>

          <View style={styles.waveContainer}>
            <WaveDivider />
          </View>

          <View style={styles.formSection}>
            <Text style={styles.title}>Iniciar Sesión</Text>
            <View style={styles.titleUnderline} />

            <Text style={styles.label}>Correo Electrónico</Text>
            <View style={styles.inputContainer}>
              <View style={styles.inputIcon}><MailIcon /></View>
              <TextInput
                style={styles.input}
                placeholder="usuario@ejemplo.com"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={styles.label}>Contraseña</Text>
            <View style={styles.inputContainer}>
              <View style={styles.inputIcon}><LockIcon /></View>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Ingresa tu contraseña"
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

            <View style={styles.optionsRow}>
              <TouchableOpacity style={styles.rememberRow} onPress={() => setRememberMe(!rememberMe)} activeOpacity={0.7}>
                <CheckboxIcon checked={rememberMe} />
                <Text style={styles.rememberText}>Recordarme</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/(auth)/reset-password' as any)} activeOpacity={0.7}>
                <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={signInWithEmail} disabled={loading || loadingGoogle} activeOpacity={0.85}>
              {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.loginButtonText}>Entrar</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.googleButton} onPress={signInWithGoogle} disabled={loading || loadingGoogle} activeOpacity={0.85}>
              {loadingGoogle ? <ActivityIndicator color={COLOR_SKY_BLUE} /> : (
                <>
                  <GoogleIcon />
                  <Text style={styles.googleButtonText}>Continuar con Google</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={styles.signupBaseText}>¿No tienes una cuenta? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/sign-up' as any)} activeOpacity={0.7}>
                <Text style={styles.signupLink}>Regístrate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLOR_BG },
  topSection: { height: height * 0.38, backgroundColor: COLOR_SKY_BLUE, overflow: 'hidden' },
  waveContainer: { marginTop: -2, backgroundColor: COLOR_SKY_BLUE },
  formSection: { backgroundColor: COLOR_BG, paddingHorizontal: 28, paddingTop: 4, paddingBottom: 40 },
  title: { 
    fontSize: 32, 
    fontWeight: '700', // Un bold más limpio y moderno
    color: COLOR_TEXT_MAIN, 
    letterSpacing: -0.8, // Letras ligeramente más juntas
    marginBottom: 6 
  },
  titleUnderline: { width: 32, height: 4, backgroundColor: COLOR_ACCENT, borderRadius: 2, marginBottom: 28 },
  label: { 
    fontSize: 12, 
    fontWeight: '600', 
    color: COLOR_TEXT_MUTED, 
    marginBottom: 8, 
    textTransform: 'uppercase', 
    letterSpacing: 0.8 // Más espacio para las labels miniatura
  },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderBottomWidth: 1.5, 
    borderBottomColor: '#E2E8F0', 
    marginBottom: 24, 
    paddingBottom: 10 
  },
  inputIcon: { paddingRight: 12, justifyContent: 'center' },
  input: { 
    flex: 1, 
    fontSize: 16, 
    color: COLOR_TEXT_MAIN, 
    paddingVertical: 0,
    fontWeight: '500' // Texto de input un poco más grueso
  },
  eyeButton: { paddingLeft: 8, paddingVertical: 2 },
  optionsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 35 },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rememberText: { fontSize: 14, color: COLOR_TEXT_MUTED, fontWeight: '500' },
  forgotText: { fontSize: 14, color: COLOR_SKY_BLUE, fontWeight: '700' },
  loginButton: { 
    backgroundColor: COLOR_ACCENT, 
    borderRadius: 12, // Bordes un poco más rectos (minimalistas)
    height: 54, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: 16, 
    shadowColor: COLOR_ACCENT, 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.2, 
    shadowRadius: 8, 
    elevation: 4 
  },
  loginButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
  googleButton: { 
    flexDirection: 'row', 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1.5, 
    borderColor: '#E2E8F0', 
    borderRadius: 12, 
    height: 54, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: 30 
  },
  googleButtonText: { color: COLOR_TEXT_MAIN, fontSize: 15, fontWeight: '700', marginLeft: 12 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  signupBaseText: { fontSize: 15, color: COLOR_TEXT_MUTED },
  signupLink: { fontSize: 15, color: COLOR_SKY_BLUE, fontWeight: '800' },
});