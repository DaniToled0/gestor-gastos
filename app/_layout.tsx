import { useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '../src/modules/auth/AuthProvider';
import * as Linking from 'expo-linking'; // <-- Importación para los Deep Links

// Inicializamos el cliente de React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutos de caché
    },
  },
});

// Este componente maneja la lógica de redirección
const InitialLayout = () => {
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // 1. Escuchador de Enlaces Profundos (Deep Links)
  useEffect(() => {
    const handleDeepLink = (event: Linking.EventType) => {
      let data = Linking.parse(event.url);
      
      // Si el link trae la ruta de actualizar contraseña, forzamos esa pantalla
      if (data.path === '(auth)/update-password') {
        router.push('/(auth)/update-password' as any);
      }
    };

    // Escucha cuando la app está minimizada en segundo plano
    const subscription = Linking.addEventListener('url', handleDeepLink);

    // Escucha cuando la app está completamente cerrada (Cold start)
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url });
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // 2. Guardia de Seguridad de Rutas
  useEffect(() => {
    // Si Supabase todavía está checando la sesión, no hacemos nada aún
    if (isLoading) return;

    // Checamos si el usuario está intentando acceder a la carpeta (auth)
    const inAuthGroup = segments[0] === '(auth)' as any;

    if (!session && !inAuthGroup) {
      // No hay sesión -> Lo mandamos a iniciar sesión
      router.replace('/(auth)/sign-in' as any);
    } else if (session && inAuthGroup) {
      // Sí hay sesión pero está en la pantalla de login -> Lo mandamos a la app
      router.replace('/(tabs)' as any);
    }
  }, [session, isLoading, segments]);

  // Slot renderiza la ruta actual (ya sea auth o tabs)
  return <Slot />;
};

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <InitialLayout />
      </AuthProvider>
    </QueryClientProvider>
  );
}