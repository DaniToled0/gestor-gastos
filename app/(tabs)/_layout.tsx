import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Inicio',
          // Más adelante le pondremos iconos chidos aquí
        }} 
      />
    </Tabs>
  );
}
