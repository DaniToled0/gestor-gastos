import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { supabase } from '../../src/lib/supabase';

export default function DashboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Panel Principal</Text>
      <Text>Aquí irá tu resumen financiero</Text>

      <TouchableOpacity onPress={() => supabase.auth.signOut()} style={{ marginTop: 50, padding: 20, backgroundColor: 'red' }}>
        <Text style={{ color: 'white' }}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>

  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
});