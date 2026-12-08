import'./src/lib/dayjs';

import { StatusBar } from 'expo-status-bar';
import { 
  useFonts, 
  Inter_400Regular, 
  Inter_600SemiBold, 
  Inter_700Bold, 
  Inter_800ExtraBold
} from '@expo-google-fonts/inter'
import { Loading } from './src/components/Loading';
import { Routes } from './src/routes';

export default function App() {
  //hook que verifica se as fontes foram carregadas
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular, 
    Inter_600SemiBold, 
    Inter_700Bold, 
    Inter_800ExtraBold
  });

  if(!fontsLoaded && !fontError){
    return(
      <Loading/>
    );
  }

  return (
    <>
      <Routes />
      <StatusBar style="light" />
    </>
  );
}

